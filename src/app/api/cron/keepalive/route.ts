import { NextResponse } from 'next/server';
import { getAdminSupabase } from '../../_helpers';

export const dynamic = 'force-dynamic';
export const maxDuration = 30; // Maximum allowed duration for keepalive

export async function GET() {
  const admin = getAdminSupabase();

  if (!admin) {
    return NextResponse.json(
      { ok: false, error: 'Supabase não configurado.' },
      { status: 500 }
    );
  }

  const startTime = Date.now();

  try {
    // Ultra-lightweight ping query to keep database warm and reset 7-day inactivity counter
    const { data, error } = await admin
      .from('certificados')
      .select('id')
      .limit(1);

    const latencyMs = Date.now() - startTime;

    if (error) {
      console.warn('[KeepAlive] Supabase ping returned error:', error.message);
      return NextResponse.json(
        {
          ok: false,
          latencyMs,
          error: error.message,
          timestamp: new Date().toISOString()
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        status: 'Supabase acordado e operacional',
        latencyMs,
        count: data?.length ?? 0,
        timestamp: new Date().toISOString()
      },
      { status: 200 }
    );
  } catch (err: any) {
    const latencyMs = Date.now() - startTime;
    console.error('[KeepAlive] Exceção durante ping do Supabase:', err);
    return NextResponse.json(
      {
        ok: false,
        latencyMs,
        error: err?.message || 'Erro inesperado',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    );
  }
}
