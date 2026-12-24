import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase';

/**
 * API Cron — Envoi des rappels de répétition espacée (J+1, J+3, J+7) via Resend.
 * Déclenché quotidiennement par .github/workflows/reminders.yml avec CRON_SECRET.
 */
export async function POST(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET || '';
  const authHeader = req.headers.get('authorization') || '';

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized CRON request' }, { status: 401 });
  }

  const sb = getSupabaseAdminClient();
  const resendKey = process.env.RESEND_API_KEY || '';
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Cours Audio PERDIR <onboarding@resend.dev>';
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://votre-app.vercel.app';

  if (!sb || !resendKey || resendKey.includes('votre_cle')) {
    return NextResponse.json({
      ok: true,
      dryRun: true,
      message: 'Configurez SUPABASE_SERVICE_ROLE_KEY et RESEND_API_KEY pour l’envoi réel des rappels J+1 / J+3 / J+7.',
    });
  }

  const nowIso = new Date().toISOString();
  const { data: dueReminders, error } = await sb
    .from('email_reminders')
    .select('id, stage, course_id, user_id, profiles!inner(email, login, reminders_enabled), courses!inner(title)')
    .eq('status', 'pending')
    .lte('scheduled_for', nowIso)
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  let sent = 0;
  let skipped = 0;

  for (const row of dueReminders || []) {
    const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const course = Array.isArray(row.courses) ? row.courses[0] : row.courses;

    if (!profile?.reminders_enabled) {
      await sb.from('email_reminders').update({ status: 'cancelled' }).eq('id', row.id);
      skipped++;
      continue;
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [profile.email],
        subject: `[Rappel ${row.stage}] Consolidez votre cours : ${course?.title || row.course_id}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:auto;padding:20px;background:#0f172a;color:#f1f5f9;border-radius:14px;">
            <h2 style="color:#38bdf8;">Rappel de répétition espacée (${row.stage})</h2>
            <p>Bonjour <strong>${profile.login}</strong>,</p>
            <p>C’est le moment idéal (${row.stage}) pour réécouter l’<strong>Audio 2 (Analyse pédagogique)</strong> et valider le <strong>Quiz de 30 questions</strong> du cours :</p>
            <p style="font-size:16px;font-weight:bold;color:#fbbf24;">${course?.title || row.course_id}</p>
            <p><a href="${appUrl}/cours/${row.course_id}" style="display:inline-block;padding:10px 18px;background:#4f46e5;color:#fff;text-decoration:none;border-radius:999px;font-weight:bold;">Ouvrir le cours →</a></p>
            <p style="font-size:12px;color:#94a3b8;margin-top:20px;">Vous pouvez désactiver ces rappels à tout moment dans votre profil.</p>
          </div>
        `,
      }),
    });

    if (res.ok) {
      await sb.from('email_reminders').update({ status: 'sent', sent_at: new Date().toISOString() }).eq('id', row.id);
      sent++;
    } else {
      const errTxt = await res.text();
      await sb.from('email_reminders').update({ status: 'failed', error_message: errTxt.slice(0, 300) }).eq('id', row.id);
    }
  }

  return NextResponse.json({ ok: true, checked: (dueReminders || []).length, sent, skipped });
}
