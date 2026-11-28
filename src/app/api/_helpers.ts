import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/session';
import type { NextRequest } from 'next/server';

// ── Shared helpers ────────────────────────────────────────────────────────────

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const SERIAL_RE = /^[A-Za-z0-9_-]{1,64}$/;

export const ALLOWED_CERTIFICATE_FIELDS = [
  'cuteleiro_id',
  'nome_peca',
  'comprador',
  'descricao',
  'tipo_aco_damasco',
  'numero_camadas',
  'comprimento_total_cm',
  'comprimento_lamina_cm',
  'tamanho_total_pol',
  'tamanho_lamina_pol',
  'espessura_mm',
  'peso_g',
  'dureza_hrc',
  'modelo',
  'desbaste',
  'tipo_construcao',
  'material_cabo',
  'material_bainha',
  'tratamento_termico',
  'acabamento',
  'tempo_producao',
  'data_conclusao',
  'edicao',
  'foto_url',
  'observacoes',
  'status',
] as const;

export const ALLOWED_BRAND_FIELDS = [
  'logo_url',
  'moldura_url',
  'marca_dagua_url',
  'assinatura_url',
  'carimbo_url',
  'nome_cuteleiro',
  'cargo_cuteleiro',
  'site_contato',
  'instagram_contato',
  'moldura_style',
  'opacidade_marca_dagua',
] as const;

export function pickAllowedFields(
  source: Record<string, unknown>,
  allowed: readonly string[]
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}

function cleanKey(k?: string): string | null {
  if (!k) return null;
  const cleaned = k.trim().replace(/^["']|["']$/g, '');
  const parts = cleaned.split('.');
  if (parts.length === 3 && cleaned.startsWith('eyJ')) {
    return cleaned;
  }
  return null;
}

export function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    cleanKey(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    cleanKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, { auth: { persistSession: false } });
}

/** Verify Origin header matches Host on cookie-authenticated mutations (defense-in-depth CSRF check). */
function isSameOrigin(request?: NextRequest): boolean {
  if (!request) return true;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost === host;
  } catch {
    return false;
  }
}

/** Verify the session cookie is valid and request is same-origin — protects all write API routes. */
export async function requireAuth(request?: NextRequest): Promise<boolean> {
  if (!isSameOrigin(request)) return false;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('mgcert_session')?.value;
    const session = await decrypt(token);
    return session?.authenticated === true;
  } catch {
    return false;
  }
}

export function unauthorized() {
  return Response.json({ error: 'Não autorizado.' }, { status: 401 });
}

export function badRequest(msg: string) {
  return Response.json({ error: msg }, { status: 400 });
}

export function serverError(msg = 'Erro interno do servidor.') {
  return Response.json({ error: msg }, { status: 500 });
}
