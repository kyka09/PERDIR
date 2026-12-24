import { NextRequest, NextResponse } from 'next/server';
import { buildCorsHeaders, requireAdmin } from '@/lib/admin-auth';

export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, { status: 204, headers: buildCorsHeaders(req) });
}

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { sb, headers } = auth;
  const { data, error } = await sb
    .from('admin_audit_logs')
    .select('id, actor_id, actor_login, action, target_type, target_id, metadata, created_at')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500, headers });
  }

  return NextResponse.json({ logs: data || [] }, { headers });
}
