import type { NextRequest } from 'next/server';
import {
  ALLOWED_CERTIFICATE_FIELDS,
  SERIAL_RE,
  UUID_RE,
  getAdminSupabase,
  pickAllowedFields,
  requireAuth,
  unauthorized,
  badRequest,
  serverError,
} from '../../_helpers';
import { hydrateCertificate } from '@/lib/storage';

export const dynamic = 'force-dynamic';

// PUT /api/certificates/[id] — update an existing certificate
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await requireAuth(request)) return unauthorized();

  const { id } = await params;
  if (!id || !UUID_RE.test(id)) return badRequest('ID inválido.');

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

  // Strict allowlist of editable certificate fields
  const fields = pickAllowedFields(body, ALLOWED_CERTIFICATE_FIELDS);
  if (fields.status !== undefined && fields.status !== 'emitido' && fields.status !== 'revogado') {
    return badRequest('Status inválido.');
  }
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

// PATCH /api/certificates/[id] — partial update (strictly revoke/restore status)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await requireAuth(request)) return unauthorized();

  const { id } = await params;
  if (!id || !UUID_RE.test(id)) return badRequest('ID inválido.');

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return badRequest('Payload inválido.');
  }

  const status = body?.status;
  if (status !== 'emitido' && status !== 'revogado') {
    return badRequest('Status inválido. Use "emitido" ou "revogado".');
  }

  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

  const { data, error } = await admin
    .from('certificados')
    .update({ status })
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
  if (!await requireAuth(request)) return unauthorized();

  const { id } = await params;
  if (!id) return badRequest('ID inválido.');

  const isUuid = UUID_RE.test(id);
  if (!isUuid && !SERIAL_RE.test(id)) {
    return badRequest('Identificador inválido.');
  }

  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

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
