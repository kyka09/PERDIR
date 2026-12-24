import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/lib/supabase';

/**
 * Route sécurisée d'authentification / initialisation du compte administrateur.
 * Le mot de passe admin est LU UNIQUEMENT depuis process.env.ADMIN_INITIAL_PASSWORD
 * (jamais en clair dans le code source ni sur GitHub).
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const login = String(body?.login || '').trim().toLowerCase();
    const password = String(body?.password || '');

    const expectedPassword = process.env.ADMIN_INITIAL_PASSWORD || '';
    const adminEmail = process.env.ADMIN_INITIAL_EMAIL || 'admin@cours-audio.local';

    if (!expectedPassword) {
      return NextResponse.json(
        {
          error:
            'ADMIN_INITIAL_PASSWORD n’est pas défini dans .env.local / Vercel. Ajoutez cette variable d’environnement pour activer le compte admin.',
        },
        { status: 503 }
      );
    }

    if (login !== 'admin' || password !== expectedPassword) {
      return NextResponse.json({ error: 'Identifiants administrateur invalides.' }, { status: 401 });
    }

    // Si Supabase Service Role est configuré, garantit l'existence du compte role='admin' en base
    const sbAdmin = getSupabaseAdminClient();
    if (sbAdmin) {
      const { data: existing } = await sbAdmin.from('profiles').select('id').eq('login', 'admin').maybeSingle();
      if (!existing) {
        const { data: created, error } = await sbAdmin.auth.admin.createUser({
          email: adminEmail,
          password: expectedPassword,
          email_confirm: true,
          user_metadata: { login: 'admin', role: 'admin' },
        });
        if (!error && created.user) {
          await sbAdmin.from('profiles').upsert({
            id: created.user.id,
            email: adminEmail,
            login: 'admin',
            role: 'admin',
            status: 'active',
          });
        }
      }
    }

    return NextResponse.json({ ok: true, login: 'admin', email: adminEmail, role: 'admin' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Erreur interne';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
