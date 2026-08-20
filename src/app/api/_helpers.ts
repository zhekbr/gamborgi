import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { decrypt } from '@/lib/session';
import type { NextRequest } from 'next/server';

// ── Shared helpers ────────────────────────────────────────────────────────────

export function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://nltokdqdnmnntgbvuhqu.supabase.co';
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdG9rZHFkbm1ubnRnYnZ1aHF1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTgwNzE4MywiZXhwIjoyMTAxMzgzMTgzfQ.Dywr3sH1Gmm9zo1wq7yx2jqvTqCe_dB89w2max2QUuw';
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Verify the session cookie is valid — protects all write API routes. */
export async function requireAuth(): Promise<boolean> {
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
