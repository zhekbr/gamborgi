import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase } from '../../_helpers';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

function isCronAuthorized(request: NextRequest): boolean {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) return true; // Optional secret: open if CRON_SECRET is not configured

  const authHeader = request.headers.get('authorization');
  if (authHeader === `Bearer ${expected}`) return true;

  const querySecret = request.nextUrl.searchParams.get('secret');
  if (querySecret === expected) return true;

  return false;
}

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ ok: false, error: 'Não autorizado.' }, { status: 401 });
  }

  const admin = getAdminSupabase();

  if (!admin) {
    return NextResponse.json(
      { ok: false, error: 'Supabase não configurado.' },
      { status: 500 }
    );
  }

  const startTime = Date.now();
  const nowIso = new Date().toISOString();

  try {
    // 1. Prefer a real lightweight write (UPSERT 1 row) to reliably reset Supabase's 7-day inactivity timer
    const { error: writeError } = await admin
      .from('keep_alive')
      .upsert({ id: 1, last_ping: nowIso }, { onConflict: 'id' });

    if (!writeError) {
      return NextResponse.json(
        {
          ok: true,
          mode: 'write',
          status: 'Supabase acordado e operacional',
          latencyMs: Date.now() - startTime,
          timestamp: nowIso,
        },
        { status: 200 }
      );
    }

    // 2. Fallback to lightweight read if the keep_alive table migration hasn't been applied yet
    console.warn('[KeepAlive] keep_alive write failed, falling back to SELECT:', writeError.message);
    const { error: readError } = await admin
      .from('certificados')
      .select('id')
      .limit(1);

    const latencyMs = Date.now() - startTime;

    if (readError) {
      console.error('[KeepAlive] Supabase fallback SELECT failed:', readError.message);
      return NextResponse.json(
        {
          ok: false,
          latencyMs,
          error: 'Falha ao comunicar com o banco de dados.',
          timestamp: nowIso,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        mode: 'select_fallback',
        status: 'Supabase acordado (aplique a migration keep_alive para escrita ativa)',
        latencyMs,
        timestamp: nowIso,
      },
      { status: 200 }
    );
  } catch (err) {
    const latencyMs = Date.now() - startTime;
    console.error('[KeepAlive] Exceção durante ping do Supabase:', err);
    return NextResponse.json(
      {
        ok: false,
        latencyMs,
        error: 'Erro inesperado durante keep-alive.',
        timestamp: nowIso,
      },
      { status: 500 }
    );
  }
}
