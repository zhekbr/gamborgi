'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ImageDown, FileDown, ArrowLeft, Share2, Check, Pencil, AlertTriangle, PlusCircle, Trash2 } from 'lucide-react';
import { fetchCertificateById, fetchBrandSettingsAsync, deleteCertificate } from '@/lib/storage';
import { Certificate, BrandSettings } from '@/lib/types';
import { ResponsiveCertificateViewer } from '@/components/ResponsiveCertificateViewer';
import { downloadCertificateAsPDF, downloadCertificateAsPNG } from '@/lib/certificate-canvas';

export default function CertificatePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [brandSettings, setBrandSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<null | 'pdf' | 'png'>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [cert, settings] = await Promise.all([
          fetchCertificateById(resolvedParams.id),
          fetchBrandSettingsAsync()
        ]);
        setCertificate(cert);
        setBrandSettings(settings);
      } catch (err) {
        console.error('Error loading certificate preview:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [resolvedParams.id]);

  const getVerifyUrl = () => {
    if (!certificate) return '';
    const base = typeof window !== 'undefined' ? window.location.origin : 'https://gamborgi-tau.vercel.app';
    return `${base}/verificar/${certificate.numero_serie}`;
  };

  const handleDelete = async () => {
    if (!certificate) return;
    const confirmed = window.confirm(
      `Tem certeza que deseja excluir permanentemente o certificado da peça "${certificate.nome_peca}" (Série: ${certificate.numero_serie})?\n\nEsta ação não poderá ser desfeita.`
    );
    if (!confirmed) return;
    await deleteCertificate(certificate.id, certificate.numero_serie);
    router.push('/historico');
  };

  const handleDownloadPdf = async () => {
    if (!certificate || !brandSettings) return;
    setExporting('pdf');
    try {
      await downloadCertificateAsPDF(certificate, brandSettings);
    } catch (err) {
      console.error('PDF export error:', err);
      alert('Erro ao gerar PDF. Tente novamente.');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadPng = async () => {
    if (!certificate || !brandSettings) return;
    setExporting('png');
    try {
      await downloadCertificateAsPNG(certificate, brandSettings);
    } catch (err) {
      console.error('PNG export error:', err);
      alert('Erro ao gerar imagem. Tente novamente.');
    } finally {
      setExporting(null);
    }
  };

  const handleCopyPublicLink = () => {
    if (!certificate) return;
    navigator.clipboard.writeText(getVerifyUrl());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500 space-y-4 glass-panel bg-white rounded-3xl max-w-lg mx-auto my-12 shadow-sm border border-slate-200">
        <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold">Carregando certificado...</p>
      </div>
    );
  }

  if (!certificate || !brandSettings) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 text-center space-y-6 glass-panel bg-white rounded-3xl border border-slate-200 shadow-sm">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-600/30 flex items-center justify-center text-amber-800">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-serif font-black text-slate-900">
            Certificado Não Encontrado
          </h1>
          <p className="text-slate-500 text-xs">
            O certificado solicitado não foi localizado no banco de dados.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/historico"
            className="w-full sm:w-auto px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs rounded-xl shadow-sm transition-all"
          >
            Ver Histórico
          </Link>
          <Link
            href="/novo-certificado"
            className="w-full sm:w-auto px-4 py-2.5 bg-gradient-to-r from-amber-600 to-yellow-500 text-slate-950 font-black text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Emitir Novo</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-12">

      {/* ACTIONS BAR */}
      <div className="glass-panel bg-white rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm border border-slate-200">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link
            href="/historico"
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-amber-900 transition-all shrink-0 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>

          <div>
            <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-600/20 uppercase tracking-widest">
              {certificate.numero_serie}
            </span>
            <h1 className="text-lg font-serif font-black text-slate-900 mt-0.5 line-clamp-1">
              {certificate.nome_peca}
            </h1>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={handleCopyPublicLink}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5 text-slate-500" />}
            <span>{copiedLink ? 'Copiado!' : 'Link'}</span>
          </button>

          <Link
            href={`/editar/${certificate.id}`}
            className="px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 border border-amber-600/30 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Pencil className="w-3.5 h-3.5 text-amber-700" />
            <span>Editar</span>
          </Link>

          {/* Excluir Certificado */}
          <button
            onClick={handleDelete}
            className="px-3 py-2 bg-white hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-300 hover:border-red-200 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
            title="Excluir Certificado"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Excluir</span>
          </button>

          {/* Download PNG (image) */}
          <button
            onClick={handleDownloadPng}
            disabled={!!exporting}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-60"
          >
            <ImageDown className="w-3.5 h-3.5" />
            <span>{exporting === 'png' ? 'Gerando…' : 'Baixar Imagem'}</span>
          </button>

          {/* Download PDF */}
          <button
            onClick={handleDownloadPdf}
            disabled={!!exporting}
            className="px-5 py-2 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:brightness-105 active:scale-95 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md shadow-amber-600/20 flex items-center gap-1.5 disabled:opacity-60"
          >
            <FileDown className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{exporting === 'pdf' ? 'Gerando…' : 'Baixar PDF'}</span>
          </button>
        </div>
      </div>

      {/* Generating indicator */}
      {exporting && (
        <div className="flex items-center justify-center gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-sm font-semibold">
          <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin shrink-0" />
          Gerando {exporting === 'pdf' ? 'PDF' : 'imagem'} do certificado — aguarde...
        </div>
      )}

      {/* A4 CANVAS PREVIEW */}
      <div className="glass-panel bg-slate-100 p-4 rounded-3xl overflow-hidden flex justify-center shadow-sm border border-slate-200">
        <ResponsiveCertificateViewer
          certificate={certificate}
          brandSettings={brandSettings}
          id="certificate-a4-document"
        />
      </div>

      <p className="text-center text-xs text-slate-400 font-medium">
        A prévia acima é apenas visual. Clique em <strong>Baixar PDF</strong> ou <strong>Baixar Imagem</strong> para obter o certificado completo.
      </p>
    </div>
  );
}
