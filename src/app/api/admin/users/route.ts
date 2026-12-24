import { NextRequest, NextResponse } from 'next/server';
import { buildCorsHeaders, checkIdempotency, logAdminAudit, requireAdmin } from '@/lib/admin-auth';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: buildCorsHeaders(req) });
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { sb, headers } = auth;
  const [usersRes, subsRes] = await Promise.all([
    sb
      .from('profiles')
      .select('id, email, login, role, status, reminders_enabled, last_login_at, created_at')
      .order('created_at', { ascending: false }),
    sb.from('annale_submissions').select('id', { count: 'exact', head: true }),
  ]);

  if (usersRes.error) {
    return NextResponse.json({ error: usersRes.error.message }, { status: 500, headers });
  }

  return NextResponse.json(
    {
      users: usersRes.data || [],
      stats: {
        totalUsers: (usersRes.data || []).length,
        totalSubmissions: subsRes.count || 0,
      },
    },
    { headers }
  );
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { sb, actor, headers } = auth;
  try {
    const body = await req.json();
    const userId = String(body?.userId || '').trim();
    const action = String(body?.action || '').trim();
    const clientMutationId = typeof body?.client_mutation_id === 'string' ? body.client_mutation_id : null;

    if (!userId || !action) {
      return NextResponse.json({ error: 'Paramètres userId et action requis.' }, { status: 400, headers });
    }

    const alreadyApplied = await checkIdempotency(sb, clientMutationId, actor.id, `admin_user_${action}`);
    if (alreadyApplied) {
      return NextResponse.json({ ok: true, idempotent: true }, { headers });
    }

    const { data: target, error: targetErr } = await sb
      .from('profiles')
      .select('id, email, login, role, status')
      .eq('id', userId)
      .maybeSingle();

    if (targetErr || !target) {
      return NextResponse.json({ error: 'Utilisateur introuvable.' }, { status: 404, headers });
    }

    // Count active admins to enforce last-admin safeguard
    const { count: activeAdminCount } = await sb
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin')
      .eq('status', 'active');

    const isLastActiveAdmin =
      target.role === 'admin' && target.status === 'active' && (activeAdminCount || 0) <= 1;

    if (action === 'set_role') {
      const nextRole = body?.role === 'admin' ? 'admin' : 'user';
      if (nextRole === 'user' && isLastActiveAdmin) {
        return NextResponse.json(
          { error: 'Action refusée : impossible de rétrograder le dernier administrateur actif.' },
          { status: 400, headers }
        );
      }
      const { error } = await sb
        .from('profiles')
        .update({ role: nextRole, updated_at: new Date().toISOString() })
        .eq('id', userId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500, headers });
      await logAdminAudit(sb, actor, 'ADMIN_SET_ROLE', 'user', userId, {
        target_login: target.login,
        previous_role: target.role,
        next_role: nextRole,
      });
      return NextResponse.json({ ok: true, role: nextRole }, { headers });
    }

    if (action === 'set_status') {
      const nextStatus = body?.status === 'suspended' ? 'suspended' : 'active';
      if (nextStatus === 'suspended' && isLastActiveAdmin) {
        return NextResponse.json(
          { error: 'Action refusée : impossible de suspendre le dernier administrateur actif.' },
          { status: 400, headers }
        );
      }
      const { error } = await sb
        .from('profiles')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', userId);
      if (error) return NextResponse.json({ error: error.message }, { status: 500, headers });
      await logAdminAudit(sb, actor, 'ADMIN_SET_STATUS', 'user', userId, {
        target_login: target.login,
        previous_status: target.status,
        next_status: nextStatus,
      });
      return NextResponse.json({ ok: true, status: nextStatus }, { headers });
    }

    if (action === 'reset_password') {
      const redirectTo = `${process.env.NEXT_PUBLIC_APP_URL || 'https://perdirconcour.vercel.app'}/auth`;
      const { error } = await sb.auth.resetPasswordForEmail(target.email, { redirectTo });
      if (error) return NextResponse.json({ error: error.message }, { status: 500, headers });
      await logAdminAudit(sb, actor, 'ADMIN_TRIGGER_PASSWORD_RESET', 'user', userId, {
        target_email: target.email,
      });
      return NextResponse.json({ ok: true, message: `Lien de réinitialisation envoyé à ${target.email}.` }, { headers });
    }

    return NextResponse.json({ error: `Action non supportée : ${action}` }, { status: 400, headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur interne';
    return NextResponse.json({ error: msg }, { status: 500, headers });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { sb, actor, headers } = auth;
  try {
    const body = await req.json();
    const userId = String(body?.userId || '').trim();
    const clientMutationId = typeof body?.client_mutation_id === 'string' ? body.client_mutation_id : null;

    if (!userId) {
      return NextResponse.json({ error: 'userId requis.' }, { status: 400, headers });
    }

    const alreadyApplied = await checkIdempotency(sb, clientMutationId, actor.id, 'admin_user_delete');
    if (alreadyApplied) {
      return NextResponse.json({ ok: true, idempotent: true }, { headers });
    }

    const { data: target } = await sb
      .from('profiles')
      .select('id, email, login, role, status')
      .eq('id', userId)
      .maybeSingle();

    if (!target) {
      return NextResponse.json({ error: 'Utilisateur introuvable.' }, { status: 404, headers });
    }

    const { count: activeAdminCount } = await sb
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin')
      .eq('status', 'active');

    if (
      target.id === actor.id ||
      (target.role === 'admin' && target.status === 'active' && (activeAdminCount || 0) <= 1)
    ) {
      return NextResponse.json(
        { error: 'Action refusée : impossible de supprimer votre propre compte ou le dernier administrateur actif.' },
        { status: 400, headers }
      );
    }

    const { error } = await sb.from('profiles').delete().eq('id', userId);
    if (error) return NextResponse.json({ error: error.message }, { status: 500, headers });

    await logAdminAudit(sb, actor, 'ADMIN_DELETE_USER', 'user', userId, {
      target_login: target.login,
      target_email: target.email,
    });

    return NextResponse.json({ ok: true }, { headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur interne';
    return NextResponse.json({ error: msg }, { status: 500, headers });
  }
}
