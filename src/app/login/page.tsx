'use client';

import React, { useState, useTransition } from 'react';
import { loginAction } from '@/app/actions/auth';
import { Flame, Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await loginAction(formData);
      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-amber-50/30 to-slate-100 px-4">
      
      {/* Background ornaments */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-amber-500/5 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-amber-600/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        
        {/* Card */}
        <div className="bg-white/95 backdrop-blur-xl border border-amber-600/15 rounded-3xl shadow-2xl shadow-amber-900/10 overflow-hidden">
          
          {/* Top accent line */}
          <div className="h-1 w-full bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-400" />

          <div className="p-8 sm:p-10 space-y-8">
            
            {/* Header */}
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="relative">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-900 flex items-center justify-center shadow-xl shadow-amber-600/30">
                    <Flame className="w-10 h-10 text-amber-100" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center shadow-sm">
                    <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>
              </div>

              <div>
                <h1 className="font-serif text-2xl font-black tracking-wide text-slate-900">
                  MARCO GAMBORGI
                </h1>
                <p className="text-xs font-extrabold tracking-[0.2em] text-amber-800 uppercase mt-1">
                  Cutelaria Artesanal • Damasco
                </p>
              </div>

              <div className="pt-1">
                <h2 className="text-base font-bold text-slate-700 flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4 text-amber-700" />
                  Acesso ao Painel Administrativo
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Informe a senha para acessar o sistema de certificados.
                </p>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Senha de Acesso
                </label>
                <div className="relative">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    autoFocus
                    placeholder="••••••••••••"
                    className="w-full px-4 py-3.5 pr-12 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-medium placeholder:text-slate-300 focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-semibold">
                  <span className="text-lg leading-none">🔒</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:brightness-105 active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed text-slate-950 font-black text-sm rounded-xl transition-all duration-300 shadow-md shadow-amber-600/30 flex items-center justify-center gap-2"
              >
                {isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-800/30 border-t-slate-900 rounded-full animate-spin" />
                    <span>Verificando...</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 stroke-[2.5]" />
                    <span>Entrar no Painel</span>
                  </>
                )}
              </button>
            </form>

            {/* Footer note */}
            <p className="text-center text-[11px] text-slate-300 leading-relaxed">
              Área restrita ao cuteleiro Marco Gamborgi.<br />
              A verificação pública de certificados está disponível em{' '}
              <a href="/verificar" className="text-amber-700 hover:underline font-semibold">
                /verificar
              </a>
            </p>
          </div>
        </div>

        {/* Bottom brand mark */}
        <p className="text-center text-[10px] text-slate-400 mt-6 font-medium tracking-wider">
          © {new Date().getFullYear()} Marco Gamborgi Cutelaria Artesanal
        </p>
      </div>
    </div>
  );
}
