'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, PlusCircle, History, ShieldCheck, Search, ArrowRight, Flame, Layers, FileText, Download } from 'lucide-react';
import { fetchAllCertificates, fetchBrandSettingsAsync } from '@/lib/storage';
import { Certificate, BrandSettings } from '@/lib/types';
import { exportCertificateToPdf } from '@/lib/pdf-generator';
import { CertificateDocument } from '@/components/CertificateDocument';

export default function DashboardPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [brandSettings, setBrandSettings] = useState<BrandSettings | null>(null);
  const [searchSerial, setSearchSerial] = useState('');
  const [loading, setLoading] = useState(true);
  const [activePdfCert, setActivePdfCert] = useState<Certificate | null>(null);

  useEffect(() => {
    async function loadData() {
      const certs = await fetchAllCertificates();
      const settings = await fetchBrandSettingsAsync();
      setCertificates(certs);
      setBrandSettings(settings);
      setLoading(false);
    }
    loadData();
  }, []);

  const totalIssued = certificates.filter(c => c.status === 'emitido').length;
  const recentCertificates = certificates.slice(0, 6);

  const handleQuickDownload = async (cert: Certificate) => {
    setActivePdfCert(cert);
    setTimeout(async () => {
      await exportCertificateToPdf('hidden-cert-render', `Certificado_${cert.numero_serie}`);
      setActivePdfCert(null);
    }, 300);
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* HIDDEN RENDERER FOR PDF DOWNLOAD */}
      {activePdfCert && brandSettings && (
        <div className="fixed -left-[9999px] -top-[9999px]">
          <CertificateDocument
            certificate={activePdfCert}
            brandSettings={brandSettings}
            id="hidden-cert-render"
          />
        </div>
      )}

      {/* TOP HEADER BAR */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-b border-slate-200/80 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
            Painel Marco Gamborgi
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/novo-certificado"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 text-slate-950 font-black text-sm shadow-md shadow-amber-600/20 hover:brightness-105 active:scale-95 transition-all"
          >
            <PlusCircle className="w-4.5 h-4.5 stroke-[2.5]" />
            <span>Novo Certificado</span>
          </Link>

          <Link
            href="/historico"
            className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition-all shadow-sm"
          >
            <History className="w-4 h-4 text-slate-500" />
            <span>Histórico</span>
          </Link>
        </div>
      </div>

      {/* SEARCH BOX */}
      <div className="glass-panel bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-slate-200">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchSerial.trim()) {
              window.location.href = `/verificar/${encodeURIComponent(searchSerial.trim())}`;
            }
          }}
          className="flex flex-col sm:flex-row items-center gap-3"
        >
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por número de série (ex: DMC-2026-0001-A9F2)..."
              value={searchSerial}
              onChange={(e) => setSearchSerial(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-xs font-mono font-bold uppercase tracking-wider focus:outline-none focus:border-amber-600"
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shrink-0"
          >
            <ShieldCheck className="w-4 h-4 text-amber-500" />
            <span>Verificar</span>
          </button>
        </form>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        <div className="glass-panel bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
          <div className="p-3.5 bg-amber-500/10 rounded-xl text-amber-800 shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-slate-500 uppercase tracking-wider">Certificados Emitidos</p>
            <p className="text-3xl font-serif font-black text-slate-900 mt-0.5">{loading ? '...' : totalIssued}</p>
          </div>
        </div>

      </div>

      {/* RECENT CERTIFICATES */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-serif font-black text-slate-900">Últimos Certificados</h2>
          <Link
            href="/historico"
            className="flex items-center gap-1 text-xs font-extrabold text-amber-800 hover:text-amber-900 uppercase tracking-wider transition-colors"
          >
            <span>Ver Todos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 glass-panel bg-white rounded-2xl">
            Carregando...
          </div>
        ) : recentCertificates.length === 0 ? (
          <div className="p-12 text-center glass-panel bg-white rounded-2xl space-y-3">
            <FileText className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-slate-700 text-sm font-semibold">Nenhum certificado registrado.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentCertificates.map((cert) => (
              <div
                key={cert.id}
                className="glass-panel bg-white hover:border-amber-600/40 rounded-2xl overflow-hidden transition-all border border-slate-200 flex flex-col group shadow-sm"
              >
                <div className="relative h-44 bg-slate-50 overflow-hidden">
                  <img
                    src={cert.foto_url}
                    alt={cert.nome_peca}
                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur px-2.5 py-0.5 rounded border border-slate-200 text-[10px] font-mono font-black text-amber-900 shadow-sm">
                    {cert.numero_serie}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-slate-900 line-clamp-1">
                      {cert.nome_peca}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold mt-0.5">
                      {cert.tipo_aco_damasco} {cert.numero_camadas ? `• ${cert.numero_camadas} camadas` : ''}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 text-[10px] font-mono">
                      {new Date(cert.data_conclusao).toLocaleDateString('pt-BR')}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleQuickDownload(cert)}
                        className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 rounded-lg text-xs font-bold transition-colors"
                        title="Baixar PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <Link
                        href={`/previa/${cert.id}`}
                        className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors"
                      >
                        Ver Ficha
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
