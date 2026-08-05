'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ShieldCheck, ShieldAlert, AlertTriangle, ArrowLeft, Award, Layers, Calendar, FileText, Download } from 'lucide-react';
import { fetchCertificateBySerial, fetchBrandSettings } from '@/lib/storage';
import { Certificate, BrandSettings } from '@/lib/types';
import { ResponsiveCertificateViewer } from '@/components/ResponsiveCertificateViewer';
import { exportCertificateToPdf } from '@/lib/pdf-generator';

export default function VerificationResultPage({ params }: { params: Promise<{ numero_serie: string }> }) {
  const resolvedParams = use(params);
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [brandSettings, setBrandSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'document'>('details');

  useEffect(() => {
    async function loadData() {
      const serial = decodeURIComponent(resolvedParams.numero_serie);
      const cert = await fetchCertificateBySerial(serial);
      const settings = fetchBrandSettings();
      setCertificate(cert);
      setBrandSettings(settings);
      setLoading(false);
    }
    loadData();
  }, [resolvedParams.numero_serie]);

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500 space-y-4 glass-panel bg-white rounded-3xl max-w-lg mx-auto my-12">
        <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold">Consultando registro...</p>
      </div>
    );
  }

  // SERIAL NOT FOUND STATE
  if (!certificate) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 space-y-6 text-center pb-16">
        <div className="mx-auto w-16 h-16 rounded-full bg-amber-500/10 border border-amber-600/30 flex items-center justify-center text-amber-800">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-serif font-black text-slate-900">
            Série Não Encontrada
          </h1>
          <p className="text-slate-600 text-xs font-mono font-bold">
            {resolvedParams.numero_serie}
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/verificar"
            className="inline-flex items-center gap-2 px-5 py-3 bg-slate-900 text-white font-bold text-xs rounded-xl shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tentar Outro Código</span>
          </Link>
        </div>
      </div>
    );
  }

  const isRevoked = certificate.status === 'revogado';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* HEADER BADGE */}
      <div className={`p-5 sm:p-7 rounded-3xl border ${
        isRevoked
          ? 'bg-red-50 border-red-200 text-red-900'
          : 'glass-panel-gold text-slate-900'
      } shadow-sm space-y-4`}>
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`p-3 rounded-2xl ${
              isRevoked ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-emerald-500/15 text-emerald-800 border border-emerald-600/30'
            }`}>
              {isRevoked ? <ShieldAlert className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
            </div>

            <div>
              <span className={`text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded ${
                isRevoked ? 'bg-red-600 text-white' : 'bg-emerald-600/15 text-emerald-900 border border-emerald-600/30'
              }`}>
                {isRevoked ? 'REVOGADO' : 'AUTÊNTICO & REGISTRADO'}
              </span>
              <h1 className="text-2xl font-serif font-black mt-1 text-slate-900">
                {certificate.nome_peca}
              </h1>
            </div>
          </div>

          <div className="text-right font-mono">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Série</span>
            <span className="text-sm font-bold text-amber-900 bg-white px-3 py-1 rounded-lg border border-amber-600/30 inline-block mt-0.5 shadow-sm">
              {certificate.numero_serie}
            </span>
          </div>
        </div>

        <div className="pt-3 border-t border-amber-600/20 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-700 font-medium">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-800" />
            <span>Cuteleiro: <strong className="text-slate-900">{brandSettings?.nome_cuteleiro || 'Marco Gamborgi'}</strong></span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>Conclusão: <strong className="text-slate-900">{new Date(certificate.data_conclusao).toLocaleDateString('pt-BR')}</strong></span>
          </div>
        </div>
      </div>

      {/* TAB SELECTOR */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('details')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'details'
              ? 'bg-amber-500/15 text-amber-900 border border-amber-600/30'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Ficha Técnica</span>
        </button>

        <button
          onClick={() => setActiveTab('document')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'document'
              ? 'bg-amber-500/15 text-amber-900 border border-amber-600/30'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Certificado PDF</span>
        </button>
      </div>

      {/* TAB 1: DETAILS */}
      {activeTab === 'details' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* KNIFE PHOTO */}
          <div className="md:col-span-5 glass-panel bg-white rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm border border-slate-200">
            <div className="relative w-full h-72 rounded-xl overflow-hidden bg-slate-50 border border-slate-200">
              <img
                src={certificate.foto_url}
                alt={certificate.nome_peca}
                className="w-full h-full object-contain p-2"
              />
            </div>
          </div>

          {/* SPECS */}
          <div className="md:col-span-7 glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
            <h2 className="text-sm font-serif font-bold text-amber-900 border-b border-slate-200 pb-2">
              Especificações Técnicas
            </h2>

            {certificate.descricao && (
              <p className="text-xs text-slate-700 italic bg-slate-50 p-3 rounded-xl border border-slate-200 font-medium">
                "{certificate.descricao}"
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Modelo</span>
                <span className="font-bold text-slate-900">{certificate.modelo || 'Artesanal'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Padrão Damasco</span>
                <span className="font-bold text-slate-900">{certificate.tipo_aco_damasco}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Tamanho Total</span>
                <span className="font-bold text-slate-900">
                  {certificate.tamanho_total_pol || (certificate.comprimento_total_cm ? (certificate.comprimento_total_cm / 2.54).toFixed(1) : '-')}″ ({certificate.comprimento_total_cm || 0} cm)
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Tamanho Lâmina</span>
                <span className="font-bold text-slate-900">
                  {certificate.tamanho_lamina_pol || (certificate.comprimento_lamina_cm ? (certificate.comprimento_lamina_cm / 2.54).toFixed(1) : '-')}″ ({certificate.comprimento_lamina_cm || 0} cm)
                </span>
              </div>

              {certificate.espessura_mm ? (
                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Espessura</span>
                  <span className="font-bold text-slate-900">{certificate.espessura_mm} mm</span>
                </div>
              ) : null}

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Desbaste</span>
                <span className="font-bold text-slate-900">{certificate.desbaste || 'Full-Flat'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Têmpera</span>
                <span className="font-bold text-slate-900">{certificate.tempera || certificate.tratamento_termico || 'Seletiva'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Construção</span>
                <span className="font-bold text-slate-900">{certificate.tipo_construcao || 'Full-Tang'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Acabamento</span>
                <span className="font-bold text-slate-900">{certificate.acabamento || 'Acetinado'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Material Cabo</span>
                <span className="font-bold text-slate-900">{certificate.material_cabo}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Bainha</span>
                <span className="font-bold text-slate-900">{certificate.material_bainha || 'Couro Bovino'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Data de Produção</span>
                <span className="font-bold text-slate-900">
                  {new Date(certificate.data_conclusao + 'T00:00:00').toLocaleDateString('pt-BR')}
                </span>
              </div>

            </div>

            {certificate.comprador && (
              <div className="p-3 bg-amber-500/10 border border-amber-600/20 rounded-xl text-xs flex justify-between items-center mt-3">
                <span className="text-slate-600 font-medium">Proprietário:</span>
                <span className="font-bold text-amber-900">{certificate.comprador}</span>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: DOCUMENT PREVIEW */}
      {activeTab === 'document' && brandSettings && (
        <div className="glass-panel bg-slate-100 p-4 rounded-3xl flex flex-col items-center border border-slate-200 shadow-sm overflow-hidden">
          <div className="mb-3 flex items-center justify-between w-full">
            <span className="text-xs text-slate-600 font-bold">Certificado Oficial</span>
            <button
              onClick={() => exportCertificateToPdf('public-cert-doc', `Certificado_${certificate.numero_serie}`)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-600 to-yellow-500 text-slate-950 font-black text-xs rounded-xl shadow"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Baixar PDF</span>
            </button>
          </div>

          <ResponsiveCertificateViewer
            certificate={certificate}
            brandSettings={brandSettings}
            id="public-cert-doc"
          />
        </div>
      )}

      {/* FOOTER */}
      <div className="pt-2 flex justify-between items-center text-xs text-slate-500 font-medium">
        <Link href="/verificar" className="hover:text-amber-900 transition-colors flex items-center gap-1">
          <ArrowLeft className="w-4 h-4" />
          <span>Nova consulta</span>
        </Link>
      </div>

    </div>
  );
}
