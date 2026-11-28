import type { NextRequest } from 'next/server';
import {
  ALLOWED_BRAND_FIELDS,
  getAdminSupabase,
  pickAllowedFields,
  requireAuth,
  unauthorized,
  badRequest,
  serverError,
} from '../_helpers';

export const dynamic = 'force-dynamic';

// POST /api/brand-settings — upsert brand settings
export async function POST(request: NextRequest) {
  if (!await requireAuth(request)) return unauthorized();

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest('Payload inválido.');
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return badRequest('Payload inválido.');
  }

  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

  // Strict allowlist of brand setting fields
  const payload = pickAllowedFields(body, ALLOWED_BRAND_FIELDS);
  payload.updated_at = new Date().toISOString();

  // Try to find existing row
  const { data: existing } = await admin
    .from('configuracoes_marca')
    .select('id')
    .limit(1)
    .single();

  let currentPayload = { ...payload };
  for (let attempt = 0; attempt < 10; attempt++) {
    const result = existing?.id
      ? await admin.from('configuracoes_marca').update(currentPayload).eq('id', existing.id).select().single()
      : await admin.from('configuracoes_marca').insert([currentPayload]).select().single();

    if (!result.error) {
      return Response.json(result.data, { status: 200 });
    }

    if (result.error.code === 'PGRST204') {
      const match = result.error.message.match(/Could not find the '([^']+)' column/);
      if (match?.[1]) {
        delete currentPayload[match[1]];
        continue;
      }
    }

    console.error('[API /brand-settings POST]', result.error);
    return serverError('Falha ao salvar configurações.');
  }

  return serverError('Falha ao salvar configurações após várias tentativas.');
}
