import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { buildCorsHeaders, checkIdempotency, logAdminAudit, requireAdmin } from '@/lib/admin-auth';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: buildCorsHeaders(req) });
}

export async function GET(req: NextRequest) {
  const headers = buildCorsHeaders(req);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      {
        settings: {
          id: 'global',
          registrations_open: true,
          maintenance_banner: '',
          updated_at: new Date().toISOString(),
        },
      },
      { headers }
    );
  }

  const sb = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await sb.from('site_settings').select('*').eq('id', 'global').maybeSingle();
  return NextResponse.json(
    {
      settings: data || {
        id: 'global',
        registrations_open: true,
        maintenance_banner: '',
        updated_at: new Date().toISOString(),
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
    const clientMutationId = typeof body?.client_mutation_id === 'string' ? body.client_mutation_id : null;
    const clientUpdatedAt = typeof body?.updated_at === 'string' ? body.updated_at : null;

    const alreadyApplied = await checkIdempotency(sb, clientMutationId, actor.id, 'admin_site_settings');
    if (alreadyApplied) {
      return NextResponse.json({ ok: true, idempotent: true }, { headers });
    }

    // Last-Write-Wins conflict check
    const { data: current } = await sb.from('site_settings').select('*').eq('id', 'global').maybeSingle();
    if (
      current?.updated_at &&
      clientUpdatedAt &&
      new Date(current.updated_at).getTime() > new Date(clientUpdatedAt).getTime()
    ) {
      await logAdminAudit(sb, actor, 'SYNC_CONFLICT_LWW_SERVER_WINS', 'site_settings', 'global', {
        server_updated_at: current.updated_at,
        client_updated_at: clientUpdatedAt,
      });
      return NextResponse.json(
        { ok: true, conflict: 'server_newer', settings: current },
        { headers }
      );
    }

    const nextPayload = {
      id: 'global',
      registrations_open:
        typeof body?.registrations_open === 'boolean'
          ? body.registrations_open
          : (current?.registrations_open ?? true),
      maintenance_banner:
        typeof body?.maintenance_banner === 'string'
          ? body.maintenance_banner.trim()
          : (current?.maintenance_banner ?? ''),
      updated_by: actor.id,
      updated_at: new Date().toISOString(),
    };

    const { data: saved, error } = await sb
      .from('site_settings')
      .upsert(nextPayload, { onConflict: 'id' })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500, headers });

    await logAdminAudit(sb, actor, 'ADMIN_UPDATE_SITE_SETTINGS', 'site_settings', 'global', {
      registrations_open: nextPayload.registrations_open,
      maintenance_banner: nextPayload.maintenance_banner,
    });

    return NextResponse.json({ ok: true, settings: saved }, { headers });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur interne';
    return NextResponse.json({ error: msg }, { status: 500, headers });
  }
}
