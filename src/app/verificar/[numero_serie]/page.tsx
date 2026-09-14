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
                <span className="font-bold text-slate-900">{certificate.modelo || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Padrão Damasco</span>
                <span className="font-bold text-slate-900">{certificate.tipo_aco_damasco || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Tamanho Total</span>
                <span className="font-bold text-slate-900">
                  {certificate.comprimento_total_cm 
                    ? `${certificate.comprimento_total_cm} cm` 
                    : (certificate.tamanho_total_pol ? `${certificate.tamanho_total_pol}″` : '—')}
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Tamanho Lâmina</span>
                <span className="font-bold text-slate-900">
                  {certificate.comprimento_lamina_cm 
                    ? `${certificate.comprimento_lamina_cm} cm` 
                    : (certificate.tamanho_lamina_pol ? `${certificate.tamanho_lamina_pol}″` : '—')}
                </span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Espessura</span>
                <span className="font-bold text-slate-900">{certificate.espessura_mm ? `${certificate.espessura_mm} mm` : '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Desbaste</span>
                <span className="font-bold text-slate-900">{certificate.desbaste || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Têmpera</span>
                <span className="font-bold text-slate-900">{certificate.tempera || certificate.tratamento_termico || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Construção</span>
                <span className="font-bold text-slate-900">{certificate.tipo_construcao || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Acabamento</span>
                <span className="font-bold text-slate-900">{certificate.acabamento || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Material Cabo</span>
                <span className="font-bold text-slate-900">{certificate.material_cabo || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Bainha</span>
                <span className="font-bold text-slate-900">{certificate.material_bainha || '—'}</span>
              </div>

              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Data de Conclusão</span>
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
          <div className="mb-3 flex flex-wrap items-center justify-between w-full gap-2">
            <span className="text-xs text-slate-600 font-bold">Certificado Oficial</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const verifyUrl = typeof window !== 'undefined' ? window.location.href : `https://gamborgi-tau.vercel.app/verificar/${certificate.numero_serie}`;
                  const message = `*Certificado de Autenticidade - Cutelaria Marco Gamborgi*\n\n*Peça:* ${certificate.nome_peca}\n*Nº de Série:* ${certificate.numero_serie}\n*Aço:* ${certificate.tipo_aco_damasco || 'Não informado'}\n${certificate.comprador ? `*Proprietário:* ${certificate.comprador}\n` : ''}\n🔍 *Verificação Pública:*\n${verifyUrl}`;
                  exportCertificateToPdf('public-cert-doc', `Certificado_${certificate.numero_serie}`).catch(() => {
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`, '_blank');
                  });
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
                title="Compartilhar no WhatsApp"
              >
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
                <span>WhatsApp</span>
              </button>

              <button
                onClick={() => exportCertificateToPdf('public-cert-doc', `Certificado_${certificate.numero_serie}`)}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-amber-600 to-yellow-500 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Baixar PDF</span>
              </button>
            </div>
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
