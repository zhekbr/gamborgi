'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createSession, deleteSession } from '@/lib/session';

// ── In-process rate limiter ──────────────────────────────────────────────────
// Limits login attempts per client IP derived from trusted request headers.
// In a multi-instance deployment, pair with Cloudflare Rate Limiting rules or KV/Redis.
const RATE_LIMIT_MAX = 8;                     // max attempts
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;  // 15-minute window
const MAX_TRACKED_IPS = 1000;

interface AttemptRecord { count: number; firstAttempt: number }
const loginAttempts = new Map<string, AttemptRecord>();

async function getClientIP(): Promise<string> {
  const hdrs = await headers();
  const cfIp = hdrs.get('cf-connecting-ip')?.trim();
  if (cfIp) return cfIp;

  const forwarded = hdrs.get('x-forwarded-for')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;

  const realIp = hdrs.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  return 'unknown';
}

function pruneExpiredAttempts(now: number) {
  if (loginAttempts.size <= MAX_TRACKED_IPS) return;
  for (const [key, rec] of loginAttempts.entries()) {
    if (now - rec.firstAttempt > RATE_LIMIT_WINDOW_MS) {
      loginAttempts.delete(key);
    }
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  pruneExpiredAttempts(now);
  const rec = loginAttempts.get(ip);
  if (!rec || now - rec.firstAttempt > RATE_LIMIT_WINDOW_MS) {
    loginAttempts.set(ip, { count: 1, firstAttempt: now });
    return false;
  }
  rec.count += 1;
  if (rec.count > RATE_LIMIT_MAX) return true;
  return false;
}

function clearAttempts(ip: string) {
  loginAttempts.delete(ip);
}

// ── Server Actions ───────────────────────────────────────────────────────────

export async function loginAction(formData: FormData): Promise<{ error?: string }> {
  const ip = await getClientIP();

  if (isRateLimited(ip)) {
    return { error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.' };
  }

  const password = formData.get('password') as string | null;

  if (!password || password.trim() === '') {
    return { error: 'Informe a senha de acesso.' };
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    console.error('[Auth] ADMIN_PASSWORD não configurado no ambiente.');
    return { error: 'Autenticação indisponível: configuração pendente no servidor.' };
  }

  // Constant-time comparison to prevent timing attacks
  if (!timingSafeEqual(password, adminPassword)) {
    return { error: 'Senha incorreta. Tente novamente.' };
  }

  clearAttempts(ip);
  await createSession();
  redirect('/');
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect('/login');
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Constant-time string comparison to prevent timing-based password leaks. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // Still iterate to avoid length-based timing leak
    let dummy = 0;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      dummy |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    }
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}
