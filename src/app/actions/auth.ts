'use server';

import { redirect } from 'next/navigation';
import { createSession, deleteSession } from '@/lib/session';

// ── In-process rate limiter ──────────────────────────────────────────────────
// Limits login attempts per IP to protect against brute-force attacks.
// In a multi-instance deployment, use Redis/Upstash instead.
const RATE_LIMIT_MAX = 8;           // max attempts
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15-minute window

interface AttemptRecord { count: number; firstAttempt: number }
const loginAttempts = new Map<string, AttemptRecord>();

function getClientIP(formData: FormData): string {
  // Server Actions don't expose the request directly; IP comes via forwarded headers
  // injected by the framework. Fall back to a sentinel so we still rate-limit.
  return (formData.get('__ip__') as string | null) || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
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
  const ip = getClientIP(formData);

  if (isRateLimited(ip)) {
    return { error: 'Muitas tentativas. Aguarde 15 minutos e tente novamente.' };
  }

  const password = formData.get('password') as string | null;

  if (!password || password.trim() === '') {
    return { error: 'Informe a senha de acesso.' };
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return { error: 'Servidor sem senha configurada. Contate o administrador.' };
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
