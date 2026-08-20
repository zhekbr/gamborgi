'use server';

import { redirect } from 'next/navigation';
import { createSession, deleteSession } from '@/lib/session';

export async function loginAction(formData: FormData): Promise<{ error?: string }> {
  const password = formData.get('password') as string | null;

  if (!password || password.trim() === '') {
    return { error: 'Informe a senha de acesso.' };
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    // If env var not configured, deny all access
    return { error: 'Servidor sem senha configurada. Contate o administrador.' };
  }

  if (password !== adminPassword) {
    return { error: 'Senha incorreta. Tente novamente.' };
  }

  await createSession();
  redirect('/');
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect('/login');
}
