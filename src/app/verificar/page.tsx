'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Search, Flame } from 'lucide-react';

export default function VerifySearchPage() {
  const router = useRouter();
  const [serialInput, setSerialInput] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (serialInput.trim()) {
      router.push(`/verificar/${encodeURIComponent(serialInput.trim())}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-12 space-y-8">
      
      {/* BRAND ICON & TITLE */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-600/20 text-amber-800 flex items-center justify-center mx-auto shadow-inner">
          <Flame className="w-9 h-9" />
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif font-black text-slate-900 tracking-tight">
          Verificar Autenticidade
        </h1>
        <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">
          Cutelaria Marco Gamborgi
        </p>
      </div>

      {/* SEARCH CARD */}
      <div className="glass-panel bg-white rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm border border-slate-200">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              required
              placeholder="Digite o número de série (ex: DMC-2026-0001-A9F2)..."
              value={serialInput}
              onChange={(e) => setSerialInput(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-300 rounded-2xl text-slate-900 placeholder-slate-400 text-sm font-mono font-bold uppercase tracking-widest focus:outline-none focus:border-amber-600"
            />
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-2xl transition-all shadow-md flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <span>Consultar Registro</span>
          </button>
        </form>
      </div>

    </div>
  );
}
