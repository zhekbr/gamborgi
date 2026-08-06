'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Save, Upload, RefreshCw, Check, Shield, Image as ImageIcon, User } from 'lucide-react';
import { fetchBrandSettings, fetchBrandSettingsAsync, saveBrandSettings, DEFAULT_BRAND_SETTINGS } from '@/lib/storage';
import { BrandSettings } from '@/lib/types';

export default function SettingsPage() {
  const [settings, setSettings] = useState<BrandSettings>(DEFAULT_BRAND_SETTINGS);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingRemote, setLoadingRemote] = useState(true);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const watermarkInputRef = useRef<HTMLInputElement>(null);
  const stampInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Show local data instantly
    setSettings(fetchBrandSettings());
    // Then pull latest from Supabase
    fetchBrandSettingsAsync().then((remote) => {
      setSettings(remote);
      setLoadingRemote(false);
    });
  }, []);

  const handleFileUpload = (file: File, key: keyof BrandSettings) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setSettings(prev => ({ ...prev, [key]: e.target?.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBrandSettings(settings);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err) {
      alert('Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    if (confirm('Restaurar dados padrão?')) {
      await saveBrandSettings(DEFAULT_BRAND_SETTINGS);
      setSettings(DEFAULT_BRAND_SETTINGS);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      
      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-slate-900">
            Configurações
          </h1>
          {loadingRemote && (
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
              <span className="w-3 h-3 border border-amber-500 border-t-transparent rounded-full animate-spin inline-block" />
              Sincronizando com servidor...
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleResetDefaults}
          className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Restaurar</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* 1. PROFILE */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <h2 className="text-sm font-serif font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <User className="w-4 h-4 text-amber-700" />
            <span>1. Cuteleiro</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Nome do Cuteleiro
              </label>
              <input
                type="text"
                value={settings.nome_cuteleiro}
                onChange={(e) => setSettings({ ...settings, nome_cuteleiro: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Cargo / Título
              </label>
              <input
                type="text"
                value={settings.cargo_cuteleiro}
                onChange={(e) => setSettings({ ...settings, cargo_cuteleiro: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Website
              </label>
              <input
                type="text"
                value={settings.site_contato}
                onChange={(e) => setSettings({ ...settings, site_contato: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Instagram
              </label>
              <input
                type="text"
                value={settings.instagram_contato}
                onChange={(e) => setSettings({ ...settings, instagram_contato: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 text-xs focus:border-amber-600 focus:outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* 2. LOGO & WATERMARK */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <h2 className="text-sm font-serif font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-700" />
            <span>2. Logo & Marca D'água</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Logotipo Principal
              </label>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <div className="h-14 w-28 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                  <img
                    src={settings.logo_url}
                    alt="Logo"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Alterar</span>
                </button>
              </div>
              <input
                type="file"
                ref={logoInputRef}
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo_url')}
                className="hidden"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Marca D'água (Fundo do PDF)
              </label>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-12 w-12 bg-white rounded-lg p-1 flex items-center justify-center border border-slate-200">
                    <img
                      src={settings.marca_dagua_url}
                      alt="Watermark"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => watermarkInputRef.current?.click()}
                    className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Alterar</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center gap-3">
                  <span className="text-xs text-slate-600 font-medium whitespace-nowrap">
                    Opacidade: {Math.round((settings.opacidade_marca_dagua || 0.10) * 100)}%
                  </span>
                  <input
                    type="range"
                    min="0.05"
                    max="0.25"
                    step="0.01"
                    value={settings.opacidade_marca_dagua || 0.10}
                    onChange={(e) => setSettings({ ...settings, opacidade_marca_dagua: Number(e.target.value) })}
                    className="w-full accent-amber-600"
                  />
                </div>
              </div>
              <input
                type="file"
                ref={watermarkInputRef}
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'marca_dagua_url')}
                className="hidden"
              />
            </div>

          </div>
        </div>

        {/* 3. STAMP & SIGNATURE */}
        <div className="glass-panel bg-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm border border-slate-200">
          <h2 className="text-sm font-serif font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2">
            <Shield className="w-4 h-4 text-amber-700" />
            <span>3. Carimbo & Assinatura</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Carimbo Oficial
              </label>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <div className="h-14 w-14 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                  <img
                    src={settings.carimbo_url}
                    alt="Carimbo"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => stampInputRef.current?.click()}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Alterar</span>
                </button>
              </div>
              <input
                type="file"
                ref={stampInputRef}
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'carimbo_url')}
                className="hidden"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700">
                Assinatura do Cuteleiro
              </label>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
                <div className="h-14 w-28 bg-white p-1 rounded-lg border border-slate-200 flex items-center justify-center">
                  <img
                    src={settings.assinatura_url}
                    alt="Assinatura"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => signatureInputRef.current?.click()}
                  className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-sm"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Alterar</span>
                </button>
              </div>
              <input
                type="file"
                ref={signatureInputRef}
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'assinatura_url')}
                className="hidden"
              />
            </div>

          </div>
        </div>

        {/* SAVE BUTTON */}
        <div className="sticky bottom-6 z-30 p-4 glass-panel bg-white rounded-xl flex items-center justify-between gap-4 shadow-xl border border-amber-600/30">
          <div className="text-xs text-slate-600 font-medium">
            {savedSuccess && (
              <span className="text-emerald-700 font-bold flex items-center gap-1">
                <Check className="w-4 h-4" /> Salvo no servidor com sucesso!
              </span>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500 hover:brightness-105 active:scale-95 text-slate-950 font-black text-sm rounded-xl transition-all shadow-md shadow-amber-600/20 flex items-center gap-2 disabled:opacity-70"
          >
            {saving ? (
              <><span className="w-4 h-4 border-2 border-slate-800 border-t-transparent rounded-full animate-spin" /><span>Salvando...</span></>
            ) : (
              <><Save className="w-4.5 h-4.5 stroke-[2.5]" /><span>Salvar Configurações</span></>
            )}
          </button>
        </div>

      </form>
    </div>
  );
}
