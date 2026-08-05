'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Eye, Download, ShieldAlert, Share2, PlusCircle, RefreshCw, FileText, Pencil, RotateCcw } from 'lucide-react';
import { fetchAllCertificates, toggleRevokeCertificate, fetchBrandSettings } from '@/lib/storage';
import { Certificate, BrandSettings } from '@/lib/types';
import { CertificateDocument } from '@/components/CertificateDocument';
import { exportCertificateToPdf } from '@/lib/pdf-generator';

const DAMASCUS_PATTERNS = [
  'Todos',
  'Twist (Torcido)',
  'Random (Aleatório)',
  'Ladder (Escada)',
  'Raindrop (Gota de Chuva)',
  'Feather (Pena)',
  'Mosaico (Mosaic Damascus)',
  'San Mai Damasco'
];

export default function HistoryPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [brandSettings, setBrandSettings] = useState<BrandSettings | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPattern, setSelectedPattern] = useState('Todos');
  const [selectedStatus, setSelectedStatus] = useState<'todos' | 'emitido' | 'revogado'>('todos');

  const [activePdfCert, setActivePdfCert] = useState<Certificate | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const certs = await fetchAllCertificates();
    const settings = fetchBrandSettings();
    setCertificates(certs);
    setBrandSettings(settings);
    setLoading(false);
  }

  const handleToggleRevoke = async (id: string, serial: string, currentStatus: string) => {
    const isRevoked = currentStatus === 'revogado';
    const nextStatus = isRevoked ? 'emitido' : 'revogado';
    
    // Instant optimistic update
    setCertificates(prev => prev.map(c => (c.id === id || c.numero_serie === serial) ? { ...c, status: nextStatus } : c));
    
    // Persist changes
    await toggleRevokeCertificate(id, nextStatus);
  };

  const handleDownloadPdf = (cert: Certificate) => {
    setActivePdfCert(cert);
    setTimeout(async () => {
      await exportCertificateToPdf('history-cert-render', `Certificado_${cert.numero_serie}`);
      setActivePdfCert(null);
    }, 300);
  };

  const handleCopyLink = (serial: string) => {
    const url = `${window.location.origin}/verificar/${serial}`;
    navigator.clipboard.writeText(url);
    alert('Link copiado!');
  };

  const filteredCertificates = certificates.filter(cert => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = !query || (
      cert.numero_serie.toLowerCase().includes(query) ||
      cert.nome_peca.toLowerCase().includes(query) ||
      (cert.comprador && cert.comprador.toLowerCase().includes(query)) ||
      cert.material_cabo.toLowerCase().includes(query)
    );

    const matchesPattern = selectedPattern === 'Todos' || cert.tipo_aco_damasco === selectedPattern;
    const matchesStatus = selectedStatus === 'todos' || cert.status === selectedStatus;

    return matchesQuery && matchesPattern && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* HIDDEN RENDERER */}
      {activePdfCert && brandSettings && (
        <div className="fixed -left-[9999px] -top-[9999px]">
          <CertificateDocument
            certificate={activePdfCert}
            brandSettings={brandSettings}
            id="history-cert-render"
          />
        </div>
      )}

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
            Histórico
          </h1>
        </div>

        <Link
          href="/novo-certificado"
          className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:brightness-105 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-600/20"
        >
          <PlusCircle className="w-4 h-4 stroke-[2.5]" />
          <span>Novo Certificado</span>
        </Link>
      </div>

      {/* TOOLBAR */}
      <div className="glass-panel bg-white rounded-2xl p-4 space-y-3 shadow-sm border border-slate-200">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          
          <div className="md:col-span-6 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por série, peça ou cliente..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 text-xs font-medium focus:border-amber-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedPattern}
              onChange={(e) => setSelectedPattern(e.target.value)}
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-amber-600 focus:outline-none"
            >
              {DAMASCUS_PATTERNS.map(pattern => (
                <option key={pattern} value={pattern}>
                  Padrão: {pattern}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as any)}
              className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs font-semibold focus:border-amber-600 focus:outline-none"
            >
              <option value="todos">Status: Todos</option>
              <option value="emitido">Emitidos</option>
              <option value="revogado">Revogados</option>
            </select>
          </div>

        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>Total: <strong>{filteredCertificates.length}</strong></span>
          <button
            onClick={loadData}
            className="flex items-center gap-1 hover:text-amber-900 font-bold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 glass-panel bg-white rounded-2xl">
          Carregando...
        </div>
      ) : filteredCertificates.length === 0 ? (
        <div className="p-12 text-center glass-panel bg-white rounded-2xl space-y-2">
          <FileText className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-slate-700 text-sm font-semibold">Nenhum certificado encontrado.</p>
        </div>
      ) : (
        <div className="glass-panel bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-amber-900 uppercase font-mono text-[10px] border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Nº de Série</th>
                  <th className="px-5 py-3.5">Peça</th>
                  <th className="px-5 py-3.5">Aço / Padrão</th>
                  <th className="px-5 py-3.5">Cliente</th>
                  <th className="px-5 py-3.5">Data</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCertificates.map((cert) => {
                  const isRevoked = cert.status === 'revogado';
                  return (
                    <tr key={cert.id} className="hover:bg-slate-50 transition-colors">
                      
                      {/* Nº de Série */}
                      <td className="px-5 py-3.5">
                        <span className="font-mono text-xs font-black text-amber-900 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-600/20 inline-block">
                          {cert.numero_serie}
                        </span>
                      </td>

                      {/* Nome da Peça */}
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={cert.foto_url}
                            alt={cert.nome_peca}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-slate-50 shrink-0"
                          />
                          <span className="font-serif font-bold text-slate-900 text-xs block">
                            {cert.nome_peca}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-bold text-slate-800">
                        {cert.tipo_aco_damasco}
                      </td>

                      <td className="px-5 py-3.5 font-medium text-slate-700">
                        {cert.comprador || '—'}
                      </td>

                      <td className="px-5 py-3.5 text-slate-500 font-mono">
                        {new Date(cert.data_conclusao).toLocaleDateString('pt-BR')}
                      </td>

                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          isRevoked ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {isRevoked ? 'Revogado' : 'Emitido'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/previa/${cert.id}`}
                            className="p-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200"
                            title="Ver Ficha"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          <Link
                            href={`/editar/${cert.id}`}
                            className="p-1.5 bg-white hover:bg-slate-100 text-amber-800 rounded-lg border border-amber-300"
                            title="Editar"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => handleDownloadPdf(cert)}
                            className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 rounded-lg"
                            title="Baixar PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleCopyLink(cert.numero_serie)}
                            className="p-1.5 bg-white hover:bg-slate-100 text-slate-500 rounded-lg border border-slate-200"
                            title="Copiar Link"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleToggleRevoke(cert.id, cert.numero_serie, cert.status)}
                            className={`p-1.5 rounded-lg border transition-colors ${
                              isRevoked 
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200' 
                                : 'bg-red-50 hover:bg-red-100 text-red-700 border-red-200'
                            }`}
                            title={isRevoked ? 'Reativar Certificado' : 'Revogar Certificado'}
                          >
                            {isRevoked ? <RotateCcw className="w-3.5 h-3.5" /> : <ShieldAlert className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
