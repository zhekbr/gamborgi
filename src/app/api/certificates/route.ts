import type { NextRequest } from 'next/server';
import {
  ALLOWED_CERTIFICATE_FIELDS,
  getAdminSupabase,
  pickAllowedFields,
  requireAuth,
  unauthorized,
  badRequest,
  serverError,
} from '../_helpers';
import { hydrateCertificate } from '@/lib/storage';

export const dynamic = 'force-dynamic';

// GET /api/certificates — fetch all certificates
export async function GET() {
  const admin = getAdminSupabase();
  if (!admin) return serverError('Supabase não configurado.');

  const { data, error } = await admin
    .from('certificados')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[API /certificates GET]', error);
    return serverError('Falha ao buscar certificados.');
  }

  const hydrated = (data || []).map(hydrateCertificate);
  return Response.json(hydrated, { status: 200 });
}

// POST /api/certificates — create a new certificate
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

  // Strict allowlist: never accept id, numero_serie, created_at, or arbitrary columns
  const fields = pickAllowedFields(body, ALLOWED_CERTIFICATE_FIELDS);
  const payload = { ...fields, status: 'emitido' };

  let currentPayload: Record<string, unknown> = { ...payload };
  for (let attempt = 0; attempt < 15; attempt++) {
    const { data, error } = await admin
      .from('certificados')
      .insert([currentPayload])
      .select()
      .single();

    if (!error && data) {
      return Response.json(hydrateCertificate({ ...payload, ...data }), { status: 201 });
    }

    // Self-healing: remove unknown columns
    if (error?.code === 'PGRST204') {
      const match = error.message.match(/Could not find the '([^']+)' column/);
      if (match?.[1]) {
        delete currentPayload[match[1]];
        continue;
      }
    }

    console.error('[API /certificates POST]', error);
    return serverError('Falha ao criar certificado.');
  }

  return serverError('Falha ao criar certificado após várias tentativas.');
}

