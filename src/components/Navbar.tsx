'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PlusCircle, History, Settings, ShieldCheck, Home, Flame, LogOut } from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  useEffect(() => {
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        setIsKeyboardOpen(true);
      }
    };

    const handleFocusOut = () => {
      // Small timeout to avoid flicker when shifting between inputs
      setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        if (
          !active ||
          (active.tagName !== 'INPUT' &&
            active.tagName !== 'TEXTAREA' &&
            active.tagName !== 'SELECT' &&
            !active.isContentEditable)
        ) {
          setIsKeyboardOpen(false);
        }
      }, 120);
    };

    window.addEventListener('focusin', handleFocusIn);
    window.addEventListener('focusout', handleFocusOut);

    // Support visualViewport detection for mobile devices (iOS / Android)
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    const handleViewportResize = () => {
      if (vv && typeof window !== 'undefined') {
        const isKeyboard = vv.height < window.innerHeight * 0.78;
        if (isKeyboard) {
          setIsKeyboardOpen(true);
        }
      }
    };

    if (vv) {
      vv.addEventListener('resize', handleViewportResize);
    }

    return () => {
      window.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('focusout', handleFocusOut);
      if (vv) {
        vv.removeEventListener('resize', handleViewportResize);
      }
    };
  }, []);

  const navItems = [
    { label: 'Início', mobileLabel: 'Início', href: '/', icon: Home },
    { label: 'Novo Certificado', mobileLabel: 'Novo', href: '/novo-certificado', icon: PlusCircle, highlight: true },
    { label: 'Histórico', mobileLabel: 'Histórico', href: '/historico', icon: History },
    { label: 'Configurações', mobileLabel: 'Ajustes', href: '/configuracoes', icon: Settings },
    { label: 'Verificação Pública', mobileLabel: 'Verificar', href: '/verificar', icon: ShieldCheck },
  ];

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  return (
    <>
      {/* DESKTOP FLOATING HEADER */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-xl border-b border-amber-600/15 text-slate-900 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Monogram & Title */}
          <Link href="/" className="flex items-center gap-3.5 group">
            <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-900 flex items-center justify-center border border-amber-500/30 group-hover:scale-105 transition-all duration-300 shadow-md shadow-amber-600/20">
              <Flame className="w-6 h-6 text-amber-100 group-hover:scale-110 transition-transform duration-300" />
            </div>
            <div>
              <span className="font-serif text-lg font-black tracking-[0.18em] text-slate-900 block leading-tight">
                MARCO GAMBORGI
              </span>
              <span className="text-[10px] font-sans font-extrabold tracking-[0.25em] text-amber-800 uppercase block mt-0.5">
                Cutelaria Artesanal • Damasco
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              if (item.highlight) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-slate-950 font-black text-sm shadow-md shadow-amber-600/25 hover:brightness-105 active:scale-95 transition-all duration-300 ml-2"
                  >
                    <Icon className="w-4.5 h-4.5 stroke-[2.5]" />
                    <span>{item.label}</span>
                  </Link>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                    active
                      ? 'bg-amber-500/10 text-amber-900 border border-amber-600/30 shadow-inner'
                      : 'text-slate-600 hover:text-amber-900 hover:bg-slate-100/80'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-amber-700' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-amber-600 rounded-full shadow-sm shadow-amber-600" />
                  )}
                </Link>
              );
            })}

            {/* Logout button */}
            <form action={logoutAction}>
              <button
                type="submit"
                title="Sair do painel"
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-red-700 hover:bg-red-50/80 transition-all duration-300 ml-1 border border-transparent hover:border-red-200"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden lg:inline">Sair</span>
              </button>
            </form>
          </nav>
        </div>
      </header>

      {/* MOBILE FLOATING BOTTOM BAR */}
      <nav
        className={`md:hidden fixed left-2.5 right-2.5 z-50 bg-white/95 backdrop-blur-2xl border border-amber-600/20 rounded-2xl px-1.5 py-1.5 flex items-center justify-around shadow-2xl shadow-slate-950/15 transition-all duration-300 ease-in-out ${
          isKeyboardOpen
            ? 'translate-y-36 opacity-0 pointer-events-none'
            : 'translate-y-0 opacity-100'
        }`}
        style={{
          bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))'
        }}
        aria-hidden={isKeyboardOpen}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl text-[10px] font-bold tracking-tight uppercase transition-all ${
                active
                  ? 'text-amber-900 font-extrabold scale-105'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className={`p-1.5 rounded-xl transition-all ${
                item.highlight 
                  ? 'bg-gradient-to-r from-amber-600 to-yellow-500 text-slate-950 shadow-md shadow-amber-600/30' 
                  : active 
                  ? 'bg-amber-500/15 text-amber-800 border border-amber-600/30' 
                  : ''
              }`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <span className="text-[9.5px] leading-tight text-center">{item.mobileLabel || item.label}</span>
            </Link>
          );
        })}

        {/* Mobile logout */}
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex flex-col items-center gap-0.5 py-1 px-1.5 rounded-xl text-[10px] font-bold tracking-tight uppercase transition-all text-slate-400 hover:text-red-700"
          >
            <div className="p-1.5 rounded-xl">
              <LogOut className="w-4.5 h-4.5" />
            </div>
            <span className="text-[9.5px] leading-tight">Sair</span>
          </button>
        </form>
      </nav>
    </>
  );
};
