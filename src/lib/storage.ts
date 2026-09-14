import { Certificate, BrandSettings, NewCertificateForm } from './types';
import { DEFAULT_LOGO_SVG, DEFAULT_STAMP_SVG, DEFAULT_SIGNATURE_SVG, DEFAULT_WATERMARK_SVG, SAMPLE_DAMASCUS_KNIVES } from './default-assets';
import { supabase, isSupabaseConfigured } from './supabase';

const CERTIFICATES_STORAGE_KEY = 'gamborgi_certificados_v1';
const BRAND_SETTINGS_STORAGE_KEY = 'gamborgi_brand_settings_v1';

export const DEFAULT_BRAND_SETTINGS: BrandSettings = {
  logo_url: DEFAULT_LOGO_SVG,
  moldura_style: 'classic_gold',
  marca_dagua_url: DEFAULT_WATERMARK_SVG,
  opacidade_marca_dagua: 0.10,
  assinatura_url: DEFAULT_SIGNATURE_SVG,
  carimbo_url: DEFAULT_STAMP_SVG,
  nome_cuteleiro: 'Marco Gamborgi',
  cargo_cuteleiro: 'Mestre Cuteleiro',
  site_contato: 'www.marcogamborgi.com.br',
  instagram_contato: '@marcogamborgicutelaria'
};

// Generate random numeric serial number (5 to 9 digits, digits only)
export function generateRandomNumericSerial(): string {
  const length = Math.floor(Math.random() * 5) + 5; // 5 to 9 digits
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  const num = Math.floor(min + Math.random() * (max - min + 1));
  return num.toString();
}

// Initial Demo Certificates Generator (ZERADO PARA PRODUÇÃO)
export function getInitialDemoCertificates(): Certificate[] {
  return [];
}

// Generate serial number client side as fallback
export function generateClientSerialNumber(): string {
  return generateRandomNumericSerial();
}

// LocalStorage helpers
function getCertificatesFromLocalStorage(): Certificate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CERTIFICATES_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify([]));
      return [];
    }
    const certs: Certificate[] = JSON.parse(raw);
    // Filtrar e remover certificados de demonstração prévios (ex: id iniciado por demo-)
    const cleanCerts = certs.filter(c => !c.id.startsWith('demo-'));
    if (cleanCerts.length !== certs.length) {
      localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(cleanCerts));
    }
    return cleanCerts.map(hydrateCertificate);
  } catch (err) {
    console.error('Error reading certificates from localStorage:', err);
    return [];
  }
}

function saveCertificatesToLocalStorage(certs: Certificate[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(certs));
  } catch (err) {
    console.warn('Could not save to localStorage (likely quota exceeded):', err);
  }
}

function cleanMergeCert(base: Certificate, override: Partial<Certificate>): Certificate {
  const result = { ...base };
  for (const key of Object.keys(override) as (keyof Certificate)[]) {
    const val = override[key];
    if (val !== undefined && val !== null && val !== '') {
      (result as any)[key] = val;
    }
  }
  return hydrateCertificate(result);
}

// Timeout helper for resilient Supabase / network calls
function withTimeout<T>(promiseLike: Promise<T> | PromiseLike<T>, ms: number = 7000): Promise<T> {
  let timeoutId: any;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(`Timeout de conexão (${ms}ms)`)), ms);
  });
  return Promise.race([
    Promise.resolve(promiseLike).then((res) => {
      clearTimeout(timeoutId);
      return res;
    }),
    timeoutPromise
  ]);
}

export async function fetchAllCertificates(): Promise<Certificate[]> {
  const localCerts = getCertificatesFromLocalStorage();
  const localById = new Map(localCerts.map(c => [c.id, c]));

  let remoteCerts: Certificate[] | null = null;

  // 1. Try public Supabase client directly with 7s timeout
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('certificados')
          .select('*')
          .order('created_at', { ascending: false }),
        7000
      );

      if (!error && data && data.length >= 0) {
        remoteCerts = data.map(hydrateCertificate) as Certificate[];
      }
    } catch (e) {
      console.warn('Direct Supabase fetch failed or timed out, trying API fallback', e);
    }
  }

  // 2. Try server-side API endpoint if direct client fetch failed with 7s timeout
  if (remoteCerts === null && typeof window !== 'undefined') {
    try {
      const controller = new AbortController();
      const tId = setTimeout(() => controller.abort(), 7000);
      const res = await fetch('/api/certificates', { signal: controller.signal });
      clearTimeout(tId);
      if (res.ok) {
        const raw = await res.json() as Certificate[];
        remoteCerts = raw.map(hydrateCertificate);
      }
    } catch (e) {
      console.warn('API /api/certificates fetch failed or timed out', e);
    }
  }

  if (remoteCerts) {
    const supabaseIds = new Set(remoteCerts.map(c => c.id));
    const supabaseSerials = new Set(remoteCerts.map(c => c.numero_serie));

    const localOnly = localCerts.filter(c => !supabaseIds.has(c.id) && !supabaseSerials.has(c.numero_serie));

    const mergedSupabase = remoteCerts.map(sCert => {
      const localMatch = localById.get(sCert.id)
        || localCerts.find(l => l.numero_serie === sCert.numero_serie);
      if (localMatch) {
        return cleanMergeCert(sCert, localMatch);
      }
      return hydrateCertificate(sCert);
    });

    const combined = [...mergedSupabase, ...localOnly];
    saveCertificatesToLocalStorage(combined);
    return combined;
  }

  return localCerts;
}

export async function fetchCertificateById(id: string): Promise<Certificate | null> {
  if (!id) return null;

  // 1. Direct Supabase query with 6s timeout
  if (isSupabaseConfigured() && supabase) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      let query = supabase.from('certificados').select('*');
      if (isUuid) {
        query = query.eq('id', id);
      } else {
        query = query.or(`id.eq.${id},numero_serie.eq.${id}`);
      }
      const { data, error } = await withTimeout(query.maybeSingle(), 6000);
      if (!error && data) {
        const hydrated = hydrateCertificate(data);
        const local = getCertificatesFromLocalStorage().find(c => c.id === id || c.numero_serie === id);
        return local ? cleanMergeCert(hydrated, local) : hydrated;
      }
    } catch (e) {
      console.warn('Direct Supabase fetch by ID failed or timed out:', e);
    }
  }

  // 2. Fallback to full list search
  const certs = await fetchAllCertificates();
  const found = certs.find(c => c.id === id || c.numero_serie === id);
  return found ? hydrateCertificate(found) : null;
}

export async function fetchCertificateBySerial(serial: string): Promise<Certificate | null> {
  if (!serial) return null;
  const normalizedSerial = serial.trim();

  // 1. Direct Supabase query with 6s timeout
  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('certificados')
          .select('*')
          .eq('numero_serie', normalizedSerial)
          .maybeSingle(),
        6000
      );

      if (!error && data) {
        const hydrated = hydrateCertificate(data);
        const local = getCertificatesFromLocalStorage().find(c => c.numero_serie.toUpperCase() === normalizedSerial.toUpperCase());
        return local ? cleanMergeCert(hydrated, local) : hydrated;
      }
    } catch (e) {
      console.warn('Direct Supabase fetch by serial failed or timed out:', e);
    }
  }

  // 2. Fallback to full list search
  const certs = await fetchAllCertificates();
  const found = certs.find(c => c.numero_serie.toUpperCase() === normalizedSerial.toUpperCase());
  return found ? hydrateCertificate(found) : null;
}

export const META_PREFIX = '__MG_META__:';

export interface CertificateMetadataPayload {
  _desc?: string | null;
  desbaste?: string;
  tipo_construcao?: string;
  modelo?: string;
  tempera?: string;
  tamanho_total_pol?: number | null;
  tamanho_lamina_pol?: number | null;
}

export function encodeCertificateDescription(input: Record<string, any>): string | null {
  const meta: CertificateMetadataPayload = {};
  let hasMeta = false;

  const desbaste = input.desbaste || input.Desbaste;
  if (desbaste) {
    meta.desbaste = String(desbaste);
    hasMeta = true;
  }
  const construcao = input.tipo_construcao || input.tipoConstrucao || input.construcao || input.Construcao;
  if (construcao) {
    meta.tipo_construcao = String(construcao);
    hasMeta = true;
  }
  if (input.modelo) {
    meta.modelo = String(input.modelo);
    hasMeta = true;
  }
  if (input.tempera) {
    meta.tempera = String(input.tempera);
    hasMeta = true;
  }
  if (input.tamanho_total_pol !== undefined && input.tamanho_total_pol !== null && input.tamanho_total_pol !== '') {
    const p = Number(input.tamanho_total_pol);
    if (!isNaN(p)) { meta.tamanho_total_pol = p; hasMeta = true; }
  }
  if (input.tamanho_lamina_pol !== undefined && input.tamanho_lamina_pol !== null && input.tamanho_lamina_pol !== '') {
    const p = Number(input.tamanho_lamina_pol);
    if (!isNaN(p)) { meta.tamanho_lamina_pol = p; hasMeta = true; }
  }

  let baseDesc = input.descricao;
  if (baseDesc && typeof baseDesc === 'string') {
    if (baseDesc.startsWith(META_PREFIX)) {
      try {
        const parsed = JSON.parse(baseDesc.slice(META_PREFIX.length));
        if (parsed._desc) baseDesc = parsed._desc;
        else baseDesc = null;
      } catch {
        // ignore
      }
    }
  }

  if (baseDesc) {
    meta._desc = String(baseDesc);
  }

  if (hasMeta) {
    return META_PREFIX + JSON.stringify(meta);
  }

  return baseDesc ? String(baseDesc) : null;
}

export function hydrateCertificate(cert: any): Certificate {
  if (!cert || typeof cert !== 'object') return cert;

  let meta: CertificateMetadataPayload = {};
  let cleanDesc = cert.descricao || undefined;

  if (typeof cert.descricao === 'string' && cert.descricao.startsWith(META_PREFIX)) {
    try {
      meta = JSON.parse(cert.descricao.slice(META_PREFIX.length));
      cleanDesc = meta._desc || undefined;
    } catch (e) {
      console.warn('Failed to parse certificate metadata from descricao:', e);
    }
  }

  const desbaste = cert.desbaste || cert.Desbaste || meta.desbaste || undefined;
  const tipo_construcao = cert.tipo_construcao || cert.tipoConstrucao || cert.construcao || cert.Construcao || meta.tipo_construcao || undefined;
  const modelo = cert.modelo || meta.modelo || undefined;
  const tempera = cert.tempera || cert.tratamento_termico || meta.tempera || undefined;
  const tamanho_total_pol = cert.tamanho_total_pol ?? meta.tamanho_total_pol ?? undefined;
  const tamanho_lamina_pol = cert.tamanho_lamina_pol ?? meta.tamanho_lamina_pol ?? undefined;

  return {
    ...cert,
    desbaste,
    tipo_construcao,
    modelo,
    tempera,
    tamanho_total_pol,
    tamanho_lamina_pol,
    descricao: cleanDesc
  };
}

function parseNumber(val: any): number | null {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  const num = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  return isNaN(num) ? null : num;
}

export function sanitizeCertForSupabase(input: Record<string, any>): Record<string, any> {
  const payload: Record<string, any> = {
    nome_peca: String(input.nome_peca || 'Faca Artesanal'),
    tipo_aco_damasco: String(input.tipo_aco_damasco || 'Não informado'),
    material_cabo: String(input.material_cabo || 'Não informado'),
    tempo_producao: String(input.tempo_producao || 'Não informado'),
    data_conclusao: String(input.data_conclusao || new Date().toISOString().split('T')[0]),
    foto_url: String(input.foto_url || '-')
  };

  // Encoded fallback in descricao to guarantee zero data loss if table columns are missing
  payload.descricao = encodeCertificateDescription(input);

  // Nullable text fields
  if (input.comprador !== undefined) payload.comprador = input.comprador ? String(input.comprador) : null;
  if (input.material_bainha !== undefined) payload.material_bainha = input.material_bainha ? String(input.material_bainha) : null;
  if (input.acabamento !== undefined) payload.acabamento = input.acabamento ? String(input.acabamento) : null;
  if (input.edicao !== undefined) payload.edicao = input.edicao ? String(input.edicao) : null;
  if (input.observacoes !== undefined) payload.observacoes = input.observacoes ? String(input.observacoes) : null;

  // Treatment / Tempera
  const trat = input.tratamento_termico || input.tempera;
  if (trat !== undefined) payload.tratamento_termico = trat ? String(trat) : null;

  // Numeric fields
  if (input.numero_camadas !== undefined) payload.numero_camadas = parseNumber(input.numero_camadas);
  if (input.comprimento_total_cm !== undefined) payload.comprimento_total_cm = parseNumber(input.comprimento_total_cm);
  if (input.comprimento_lamina_cm !== undefined) payload.comprimento_lamina_cm = parseNumber(input.comprimento_lamina_cm);
  if (input.espessura_mm !== undefined) payload.espessura_mm = parseNumber(input.espessura_mm);
  if (input.peso_g !== undefined) payload.peso_g = parseNumber(input.peso_g);
  if (input.dureza_hrc !== undefined) payload.dureza_hrc = parseNumber(input.dureza_hrc);
  if (input.tamanho_total_pol !== undefined) payload.tamanho_total_pol = parseNumber(input.tamanho_total_pol);
  if (input.tamanho_lamina_pol !== undefined) payload.tamanho_lamina_pol = parseNumber(input.tamanho_lamina_pol);

  // Additional schema fields (if present in DB schema)
  if (input.modelo !== undefined && input.modelo) payload.modelo = String(input.modelo);
  if (input.desbaste !== undefined && input.desbaste) payload.desbaste = String(input.desbaste);
  const construcao = input.tipo_construcao || input.tipoConstrucao || input.construcao;
  if (construcao !== undefined && construcao) payload.tipo_construcao = String(construcao);

  // Status only (serial is generated by the DB DEFAULT gerar_numero_serie())
  if (input.status !== undefined) payload.status = String(input.status);

  return payload;
}

export async function createCertificate(input: NewCertificateForm): Promise<Certificate> {
  const sanitized = sanitizeCertForSupabase({ ...input, status: 'emitido' });

  // Try the secure server-side API route first (uses service role key)
  if (isSupabaseConfigured() && typeof window !== 'undefined') {
    try {
      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitized),
      });
      if (res.ok) {
        const rawSaved = await res.json();
        const savedData = cleanMergeCert(hydrateCertificate(rawSaved), input);
        const local = getCertificatesFromLocalStorage();
        saveCertificatesToLocalStorage([savedData, ...local]);
        return savedData;
      }
      console.warn('[API] POST /api/certificates failed:', res.status, await res.text());
    } catch (e) {
      console.warn('[API] POST /api/certificates error:', e);
    }
  }

  // Offline fallback: generate a unique serial client-side
  const existingSerials = new Set(
    getCertificatesFromLocalStorage().map((c) => c.numero_serie)
  );
  let serialNumber: string;
  do {
    serialNumber = generateRandomNumericSerial();
  } while (existingSerials.has(serialNumber));

  const newCert: Certificate = hydrateCertificate({
    ...input,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `cert-${Date.now()}`,
    numero_serie: serialNumber,
    status: 'emitido',
    created_at: new Date().toISOString()
  });

  const certs = getCertificatesFromLocalStorage();
  saveCertificatesToLocalStorage([newCert, ...certs]);
  return newCert;
}

export async function updateCertificate(id: string, input: Partial<NewCertificateForm>): Promise<Certificate | null> {
  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  // Always apply the edit to local storage first so the preview page always
  // sees the latest data regardless of whether the API call succeeds or not.
  const certs = getCertificatesFromLocalStorage();
  let updatedCert: Certificate | null = null;
  const updatedLocal = certs.map(c => {
    if (c.id === id) {
      updatedCert = cleanMergeCert(c, input);
      return updatedCert;
    }
    return c;
  });
  if (updatedCert) {
    saveCertificatesToLocalStorage(updatedLocal);
  }

  // Then persist to the server via the secure API route (service role key server-side)
  if (isSupabaseConfigured() && isValidUuid && typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/certificates/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanitizeCertForSupabase(input)),
      });
      if (res.ok) {
        const rawSaved = await res.json();
        const savedData = cleanMergeCert(hydrateCertificate(rawSaved), input);
        // Supabase succeeded — update local cache with server-confirmed record
        const refreshed = getCertificatesFromLocalStorage();
        const merged = refreshed.map(c => c.id === id ? savedData : c);
        saveCertificatesToLocalStorage(merged);
        return savedData;
      }
      console.warn('[API] PUT /api/certificates/[id] failed:', res.status, await res.text());
    } catch (e) {
      console.warn('[API] PUT /api/certificates/[id] error:', e);
    }
  }

  return updatedCert;
}

export async function deleteCertificate(id: string, serial?: string): Promise<boolean> {
  // 1. Remove from localStorage immediately
  const certs = getCertificatesFromLocalStorage();
  const updated = certs.filter(c => c.id !== id && (!serial || c.numero_serie !== serial));
  saveCertificatesToLocalStorage(updated);

  // 2. Persist deletion via secure server API
  if (isSupabaseConfigured() && typeof window !== 'undefined') {
    try {
      const res = await fetch(`/api/certificates/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok && serial) {
        await fetch(`/api/certificates/${serial}`, {
          method: 'DELETE',
        });
      }
    } catch (e) {
      console.warn('[API] DELETE error:', e);
    }
  }

  return true;
}

export async function toggleRevokeCertificate(id: string, targetStatus: 'emitido' | 'revogado'): Promise<boolean> {
  // 1. Update in local storage immediately
  const certs = getCertificatesFromLocalStorage();
  const targetCert = certs.find(c => c.id === id);
  const updated = certs.map(c => (c.id === id || (targetCert && c.numero_serie === targetCert.numero_serie)) ? { ...c, status: targetStatus } : c);
  saveCertificatesToLocalStorage(updated);

  // 2. Persist via the secure API route
  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  if (isSupabaseConfigured() && typeof window !== 'undefined') {
    try {
      const patchId = isValidUuid ? id : targetCert?.id;
      if (patchId) {
        await fetch(`/api/certificates/${patchId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: targetStatus }),
        });
      }
    } catch (e) {
      console.warn('[API] PATCH revoke failed', e);
    }
  }

  return true;
}

export async function revokeCertificate(id: string): Promise<boolean> {
  return toggleRevokeCertificate(id, 'revogado');
}

// ── Brand Settings: localStorage + Supabase sync ──────────────────────────

/** Synchronous local read (used as immediate fallback while async loads) */
export function fetchBrandSettings(): BrandSettings {
  if (typeof window === 'undefined') return DEFAULT_BRAND_SETTINGS;
  try {
    const raw = localStorage.getItem(BRAND_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND_SETTINGS;
    return { ...DEFAULT_BRAND_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRAND_SETTINGS;
  }
}

/**
 * Async version: tries Supabase first, falls back to localStorage.
 * Components that can await should call this for the latest data.
 */
export async function fetchBrandSettingsAsync(): Promise<BrandSettings> {
  const local = fetchBrandSettings();

  if (!isSupabaseConfigured() || !supabase) return local;

  try {
    const { data, error } = await withTimeout(
      supabase
        .from('configuracoes_marca')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(1)
        .single(),
      5000
    );

    if (!error && data) {
      const remote: BrandSettings = {
        ...DEFAULT_BRAND_SETTINGS,
        ...local, // keep local image overrides (they may be large data URIs)
        nome_cuteleiro: data.nome_cuteleiro ?? local.nome_cuteleiro,
        cargo_cuteleiro: data.cargo_cuteleiro ?? local.cargo_cuteleiro,
        site_contato: data.site_contato ?? local.site_contato,
        instagram_contato: data.instagram_contato ?? local.instagram_contato,
        opacidade_marca_dagua: data.opacidade_marca_dagua ?? local.opacidade_marca_dagua,
        moldura_style: (data.moldura_style ?? local.moldura_style) as BrandSettings['moldura_style'],
        // Prefer Supabase image URLs only if they exist and local is still the SVG default
        logo_url: data.logo_url || local.logo_url,
        marca_dagua_url: data.marca_dagua_url || local.marca_dagua_url,
        assinatura_url: data.assinatura_url || local.assinatura_url,
        carimbo_url: data.carimbo_url || local.carimbo_url,
      };
      // Keep local cache up-to-date
      if (typeof window !== 'undefined') {
        localStorage.setItem(BRAND_SETTINGS_STORAGE_KEY, JSON.stringify(remote));
      }
      return remote;
    }
  } catch (e) {
    console.warn('[BrandSettings] Supabase fetch failed, using local:', e);
  }

  return local;
}

/** Save to localStorage immediately AND persist to Supabase in background */
export async function saveBrandSettings(settings: BrandSettings): Promise<void> {
  // 1. Always save locally first (instant, works offline)
  if (typeof window !== 'undefined') {
    localStorage.setItem(BRAND_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  }

  if (!isSupabaseConfigured() || typeof window === 'undefined') return;

  // 2. Upsert into Supabase via secure server-side API route
  try {
    const basePayload: Record<string, unknown> = {
      nome_cuteleiro: settings.nome_cuteleiro,
      cargo_cuteleiro: settings.cargo_cuteleiro,
      site_contato: settings.site_contato,
      instagram_contato: settings.instagram_contato,
      opacidade_marca_dagua: settings.opacidade_marca_dagua,
      moldura_style: settings.moldura_style,
    };

    // Only persist image fields that are NOT the built-in SVG defaults
    if (settings.logo_url && !settings.logo_url.startsWith('<svg')) basePayload.logo_url = settings.logo_url;
    if (settings.marca_dagua_url && !settings.marca_dagua_url.startsWith('<svg')) basePayload.marca_dagua_url = settings.marca_dagua_url;
    if (settings.assinatura_url && !settings.assinatura_url.startsWith('<svg')) basePayload.assinatura_url = settings.assinatura_url;
    if (settings.carimbo_url && !settings.carimbo_url.startsWith('<svg')) basePayload.carimbo_url = settings.carimbo_url;

    const res = await fetch('/api/brand-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(basePayload),
    });

    if (!res.ok) {
      console.warn('[API] POST /api/brand-settings failed:', res.status, await res.text());
    }
  } catch (e) {
    console.warn('[API] POST /api/brand-settings error:', e);
  }
}
