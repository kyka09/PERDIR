import { NextRequest, NextResponse } from 'next/server';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const ALLOWED_ORIGINS = new Set([
  'https://perdirconcour.vercel.app',
  'https://perdir2027.vercel.app',
  'https://perdir-tau.vercel.app',
  'https://localhost',
  'capacitor://localhost',
  'http://localhost',
  'http://localhost:3000',
]);

export function buildCorsHeaders(req: NextRequest): Record<string, string> {
  const origin = req.headers.get('origin') || '';
  const allowedOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://perdirconcour.vercel.app';
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Mutation-Id',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    Vary: 'Origin',
  };
}

export interface AdminActor {
  id: string;
  email: string;
  login: string;
  role: 'admin';
}

export type AdminAuthResult =
  | { ok: true; actor: AdminActor; sb: SupabaseClient; headers: Record<string, string> }
  | { ok: false; response: NextResponse };

/**
 * Strict server-side RBAC guard for every /api/admin/* route.
 * Verifies the Supabase Bearer JWT and checks public.profiles (role='admin' & status='active').
 * Never relies on client-side UI hiding.
 */
export async function requireAdmin(req: NextRequest): Promise<AdminAuthResult> {
  const headers = buildCorsHeaders(req);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

  if (!supabaseUrl || !supabaseAnonKey) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Supabase non configuré côté serveur.' },
        { status: 503, headers }
      ),
    };
  }

  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Authentification requise (jeton Bearer manquant).' },
        { status: 401, headers }
      ),
    };
  }

  const sb = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data: userData, error: userErr } = await sb.auth.getUser(token);
  if (userErr || !userData.user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Session expirée ou jeton invalide.' },
        { status: 401, headers }
      ),
    };
  }

  const { data: profile, error: profErr } = await sb
    .from('profiles')
    .select('id, email, login, role, status')
    .eq('id', userData.user.id)
    .maybeSingle();

  if (profErr || !profile || profile.role !== 'admin' || profile.status !== 'active') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Accès refusé (403 Forbidden) : rôle administrateur actif requis.' },
        { status: 403, headers }
      ),
    };
  }

  return {
    ok: true,
    actor: {
      id: profile.id,
      email: profile.email,
      login: profile.login,
      role: 'admin',
    },
    sb,
    headers,
  };
}

export async function logAdminAudit(
  sb: SupabaseClient,
  actor: AdminActor,
  action: string,
  targetType: string,
  targetId?: string,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  await sb.from('admin_audit_logs').insert({
    actor_id: actor.id,
    actor_login: actor.login,
    action,
    target_type: targetType,
    target_id: targetId || null,
    metadata,
  });
}

export async function checkIdempotency(
  sb: SupabaseClient,
  clientMutationId: string | undefined | null,
  userId: string,
  mutationType: string
): Promise<boolean> {
  if (!clientMutationId) return false;
  const uuidRx = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRx.test(clientMutationId)) return false;

  const { data: existing } = await sb
    .from('sync_mutations')
    .select('client_mutation_id')
    .eq('client_mutation_id', clientMutationId)
    .maybeSingle();

  if (existing) return true; // already applied -> idempotent skip

  await sb.from('sync_mutations').insert({
    client_mutation_id: clientMutationId,
    user_id: userId,
    mutation_type: mutationType,
    status: 'synced',
  });
  return false;
}
