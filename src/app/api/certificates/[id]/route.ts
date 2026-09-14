import type { NextRequest } from 'next/server';
import { getAdminSupabase, requireAuth, unauthorized, badRequest, serverError } from '../../_helpers';
import { hydrateCertificate } from '@/lib/storage';

export const dynamic = 'force-dynamic';

// PUT /api/certificates/[id] — update an existing certificate
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await requireAuth()) return unauthorized();

  const { id } = await params;
  if (!id) return badRequest('ID inválido.');

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest('Payload inválido.');
  }

  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

  // Remove read-only fields
  const { id: _id, numero_serie, created_at, ...fields } = body as Record<string, unknown>;
  let currentPayload = { ...fields };

  for (let attempt = 0; attempt < 15; attempt++) {
    const { data, error } = await admin
      .from('certificados')
      .update(currentPayload)
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      return Response.json(hydrateCertificate({ ...fields, ...data }), { status: 200 });
    }

    // Self-healing: remove unknown columns
    if (error?.code === 'PGRST204') {
      const match = error.message.match(/Could not find the '([^']+)' column/);
      if (match?.[1]) {
        delete currentPayload[match[1]];
        continue;
      }
    }

    console.error('[API /certificates/[id] PUT]', error);
    return serverError('Falha ao atualizar certificado.');
  }

  return serverError('Falha ao atualizar certificado após várias tentativas.');
}

// PATCH /api/certificates/[id] — partial update (e.g. revoke/restore status)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await requireAuth()) return unauthorized();

  const { id } = await params;
  if (!id) return badRequest('ID inválido.');

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest('Payload inválido.');
  }

  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

  const { data, error } = await admin
    .from('certificados')
    .update(body)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[API /certificates/[id] PATCH]', error);
    return serverError('Falha ao atualizar status.');
  }

  return Response.json(hydrateCertificate(data), { status: 200 });
}

// DELETE /api/certificates/[id] — delete a certificate
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await requireAuth()) return unauthorized();

  const { id } = await params;
  if (!id) return badRequest('ID inválido.');

  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  let query = admin.from('certificados').delete();
  if (isUuid) {
    query = query.eq('id', id);
  } else {
    query = query.eq('numero_serie', id);
  }

  const { error } = await query;

  if (error) {
    console.error('[API /certificates/[id] DELETE]', error);
    return serverError('Falha ao excluir certificado.');
  }

  return Response.json({ success: true }, { status: 200 });
}

