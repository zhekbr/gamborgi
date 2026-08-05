'use client';

import React, { useState, useEffect, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { Camera, Upload, ArrowLeft, Save, Layers } from 'lucide-react';
import { fetchCertificateById, updateCertificate, generateRandomNumericSerial } from '@/lib/storage';
import { 
  Certificate, 
  NewCertificateForm,
  MODELO_OPTIONS,
  DESBASTE_OPTIONS,
  TEMPERA_OPTIONS,
  TIPO_CONSTRUCAO_OPTIONS,
  ACABAMENTO_OPTIONS,
  BAINHA_OPTIONS
} from '@/lib/types';
import Link from 'next/link';

const DAMASCUS_TYPES = [
  'Twist (Torcido)',
  'Random (Aleatório)',
  'Ladder (Escada)',
  'Raindrop (Gota de Chuva)',
  'Feather (Pena)',
  'Mosaico (Mosaic Damascus)',
  'San Mai Damasco',
  'Outro'
];

export default function EditCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [certificate, setCertificate] = useState<Certificate | null>(null);

  const [formData, setFormData] = useState<NewCertificateForm>({
    nome_peca: '',
    comprador: '',
    descricao: '',
    tipo_aco_damasco: 'Twist (Torcido)',
    numero_camadas: 240,
    comprimento_total_cm: 35,
    comprimento_lamina_cm: 22,
    espessura_mm: 4.5,
    peso_g: 320,
    dureza_hrc: 60,
    material_cabo: '',
    material_bainha: '',
    tratamento_termico: 'Têmpera Seletiva com Revenimento Duplo',
    acabamento: 'Revelado em Cloreto Férrico & Acetinado',
    tempo_producao: '30 dias',
    data_conclusao: new Date().toISOString().split('T')[0],
    edicao: 'Peça Única (#01/01)',
    foto_url: '',
    observacoes: ''
  });

  useEffect(() => {
    async function loadCert() {
      const cert = await fetchCertificateById(resolvedParams.id);
      if (cert) {
        setCertificate(cert);
        const bladeInches = cert.tamanho_lamina_pol || (cert.comprimento_lamina_cm ? Number((cert.comprimento_lamina_cm / 2.54).toFixed(1)) : undefined);
        const totalInches = cert.tamanho_total_pol || (cert.comprimento_total_cm ? Number((cert.comprimento_total_cm / 2.54).toFixed(1)) : undefined);
        setFormData({
          nome_peca: cert.nome_peca || '',
          comprador: cert.comprador || '',
          descricao: cert.descricao || '',
          tipo_aco_damasco: cert.tipo_aco_damasco || 'Twist (Torcido)',
          numero_camadas: cert.numero_camadas,
          comprimento_total_cm: cert.comprimento_total_cm,
          comprimento_lamina_cm: cert.comprimento_lamina_cm,
          tamanho_total_pol: totalInches,
          tamanho_lamina_pol: bladeInches,
          espessura_mm: cert.espessura_mm,
          peso_g: cert.peso_g,
          dureza_hrc: cert.dureza_hrc,
          modelo: cert.modelo || '',
          desbaste: cert.desbaste || '',
          tempera: cert.tempera || cert.tratamento_termico || '',
          tipo_construcao: cert.tipo_construcao || '',
          material_cabo: cert.material_cabo || '',
          material_bainha: cert.material_bainha || '',
          tratamento_termico: cert.tratamento_termico || '',
          acabamento: cert.acabamento || '',
          tempo_producao: cert.tempo_producao || '',
          data_conclusao: cert.data_conclusao || new Date().toISOString().split('T')[0],
          edicao: cert.edicao || '',
          foto_url: cert.foto_url || '',
          observacoes: cert.observacoes || ''
        });
      }
      setLoading(false);
    }
    loadCert();
  }, [resolvedParams.id]);

  const handleImageUpload = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setFormData(prev => ({ ...prev, foto_url: e.target?.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleBladeInchesChange = (val: number) => {
    const cm = Number((val * 2.54).toFixed(1));
    setFormData(prev => ({
      ...prev,
      tamanho_lamina_pol: val,
      comprimento_lamina_cm: cm
    }));
  };

  const handleTotalInchesChange = (val: number) => {
    const cm = Number((val * 2.54).toFixed(1));
    setFormData(prev => ({
      ...prev,
      tamanho_total_pol: val,
      comprimento_total_cm: cm
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.nome_peca.trim()) {
      alert('Por favor, informe o nome ou modelo da faca.');
      return;
    }
    if (!formData.material_cabo.trim()) {
      alert('Por favor, informe o material do cabo.');
      return;
    }
    if (!formData.foto_url) {
      alert('Por favor, tire uma foto ou faça upload da imagem da faca.');
      return;
    }

    setSubmitting(true);
    try {
      await updateCertificate(resolvedParams.id, formData);
      router.push(`/previa/${resolvedParams.id}`);
    } catch (error) {
      console.error('Erro ao atualizar certificado:', error);
      alert('Ocorreu um erro ao atualizar o certificado.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500 space-y-4 glass-panel bg-white rounded-3xl max-w-lg mx-auto my-12">
        <div className="w-8 h-8 border-2 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs font-semibold">Carregando dados...</p>
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="py-16 text-center text-slate-600 glass-panel bg-white rounded-3xl max-w-lg mx-auto my-12 space-y-3">
        <p className="text-sm font-bold">Certificado não encontrado.</p>
        <Link href="/historico" className="inline-block px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">
          Voltar ao Histórico
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* HEADER BAR */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href={`/previa/${certificate.id}`}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-amber-900 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-600/20 uppercase tracking-widest">
              Série: {certificate.numero_serie}
            </span>
            <h1 className="text-2xl font-serif font-black text-slate-900 mt-0.5">
              Editar Certificado
            </h1>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. PHOTO */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <label className="text-sm font-serif font-bold text-slate-900 flex items-center gap-2">
            <Camera className="w-4 h-4 text-amber-700" />
            <span>1. Foto da Peça</span>
          </label>

          {formData.foto_url ? (
            <div className="relative rounded-xl overflow-hidden border border-amber-500/30 bg-slate-50 max-h-[340px] flex items-center justify-center group">
              <img
                src={formData.foto_url}
                alt="Prévia da Faca"
                className="w-full h-full max-h-[320px] object-contain p-2"
              />
              <div className="absolute inset-0 bg-slate-900/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="px-4 py-2 bg-amber-500 text-slate-950 font-black text-xs rounded-lg shadow"
                >
                  Tirar Outra Foto
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-white text-slate-900 font-bold text-xs rounded-lg border border-slate-300"
                >
                  Galeria
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="flex items-center justify-center gap-3 p-6 bg-slate-50 border border-dashed border-amber-600/30 hover:border-amber-600 rounded-xl transition-all"
              >
                <Camera className="w-6 h-6 text-amber-800" />
                <span className="text-sm font-bold text-slate-900">Tirar Foto</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-3 p-6 bg-slate-50 border border-dashed border-slate-300 hover:border-slate-400 rounded-xl transition-all"
              >
                <Upload className="w-6 h-6 text-slate-600" />
                <span className="text-sm font-bold text-slate-900">Galeria</span>
              </button>
            </div>
          )}

          <input
            type="file"
            ref={cameraInputRef}
            accept="image/*"
            capture="environment"
            onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
            className="hidden"
          />
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
            className="hidden"
          />
        </div>

        {/* 2. IDENTIFICATION */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <h2 className="text-sm font-serif font-bold text-slate-900 border-b border-slate-100 pb-2">
            2. Identificação
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome / Modelo *
              </label>
              <input
                type="text"
                required
                value={formData.nome_peca}
                onChange={(e) => setFormData({ ...formData, nome_peca: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cliente / Comprador
              </label>
              <input
                type="text"
                value={formData.comprador || ''}
                onChange={(e) => setFormData({ ...formData, comprador: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700">
                  Série / Edição
                </label>
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, edicao: generateRandomNumericSerial() }))}
                  className="text-[10px] text-amber-700 hover:text-amber-900 font-bold underline"
                >
                  Gerar Novo Nº (5-9 dígitos)
                </button>
              </div>
              <input
                type="text"
                value={formData.edicao || ''}
                onChange={(e) => setFormData({ ...formData, edicao: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Descrição da Peça
              </label>
              <textarea
                rows={2}
                value={formData.descricao || ''}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* 3. TECHNICAL SPECS */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <h2 className="text-sm font-serif font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-700" />
            <span>3. Ficha Técnica da Faca</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* Modelo */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Modelo *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: gaúcha, chef, churrasco, utilitária, bowie..."
                value={formData.modelo || ''}
                onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Tamanho total (em polegadas) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tamanho Total (Polegadas ") *
              </label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="Ex: 14.5"
                value={formData.tamanho_total_pol || ''}
                onChange={(e) => handleTotalInchesChange(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-bold text-amber-900"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                ≈ {formData.comprimento_total_cm || 0} cm
              </span>
            </div>

            {/* Tamanho lâmina (em polegadas) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tamanho Lâmina (Polegadas ") *
              </label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="Ex: 9.5"
                value={formData.tamanho_lamina_pol || ''}
                onChange={(e) => handleBladeInchesChange(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-bold text-amber-900"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                ≈ {formData.comprimento_lamina_cm || 0} cm
              </span>
            </div>

            {/* Espessura (em mm) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Espessura (mm) *
              </label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="Ex: 4.5"
                value={formData.espessura_mm || ''}
                onChange={(e) => setFormData({ ...formData, espessura_mm: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Desbaste */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Desbaste *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: hollow, full-flat, scandi, convex..."
                value={formData.desbaste || ''}
                onChange={(e) => setFormData({ ...formData, desbaste: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Têmpera */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Têmpera *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: integral, seletiva..."
                value={formData.tempera || ''}
                onChange={(e) => setFormData({ ...formData, tempera: e.target.value, tratamento_termico: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Tipo de Construção */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tipo de Construção *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: integral hidden-tang, integral full-tang, full-tang, montada..."
                value={formData.tipo_construcao || ''}
                onChange={(e) => setFormData({ ...formData, tipo_construcao: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Padrão Damasco / Aço */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Padrão Damasco / Aço *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Twist, Feather, Random, San Mai..."
                value={formData.tipo_aco_damasco}
                onChange={(e) => setFormData({ ...formData, tipo_aco_damasco: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Nº de Camadas */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nº de Camadas
              </label>
              <input
                type="number"
                value={formData.numero_camadas || ''}
                onChange={(e) => setFormData({ ...formData, numero_camadas: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            {/* Dureza (HRC) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Dureza (HRC)
              </label>
              <input
                type="number"
                step="0.5"
                value={formData.dureza_hrc || ''}
                onChange={(e) => setFormData({ ...formData, dureza_hrc: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            {/* Peso (g) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Peso (g)
              </label>
              <input
                type="number"
                value={formData.peso_g || ''}
                onChange={(e) => setFormData({ ...formData, peso_g: e.target.value ? Number(e.target.value) : undefined })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

          </div>
        </div>

        {/* 4. MATERIALS & FINISH */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <h2 className="text-sm font-serif font-bold text-slate-900 border-b border-slate-100 pb-2">
            4. Acabamento, Bainha & Produção
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Acabamento */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Acabamento *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: polido, acetinado, oxidado, fosfatizado, stone-washed, bruto de forja..."
                value={formData.acabamento || ''}
                onChange={(e) => setFormData({ ...formData, acabamento: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Material do Cabo */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Material do Cabo *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Jacarandá da Bahia, Chifre de Cervo..."
                value={formData.material_cabo}
                onChange={(e) => setFormData({ ...formData, material_cabo: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            {/* Bainha */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Bainha *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: couro bovino, couro de búfalo, kydex, estojo, case..."
                value={formData.material_bainha || ''}
                onChange={(e) => setFormData({ ...formData, material_bainha: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Data de Produção / Conclusão */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Data de Produção / Conclusão *
              </label>
              <input
                type="date"
                required
                value={formData.data_conclusao}
                onChange={(e) => setFormData({ ...formData, data_conclusao: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-semibold"
              />
            </div>

            {/* Tempo de Produção */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tempo de Produção *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: 30 dias"
                value={formData.tempo_producao}
                onChange={(e) => setFormData({ ...formData, tempo_producao: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            {/* Observações */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Observações
              </label>
              <textarea
                rows={2}
                placeholder="Observações adicionais..."
                value={formData.observacoes || ''}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON BAR */}
        <div className="sticky bottom-6 z-30 p-4 glass-panel bg-white rounded-xl flex items-center justify-end shadow-xl border border-amber-600/30">
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:brightness-105 active:scale-95 text-slate-950 font-black text-sm rounded-xl transition-all shadow-md shadow-amber-600/20 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <span>Salvando...</span>
            ) : (
              <>
                <Save className="w-4.5 h-4.5 stroke-[2.5]" />
                <span>Salvar Alterações</span>
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
