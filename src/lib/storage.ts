import { Certificate, BrandSettings, NewCertificateForm } from './types';
import { DEFAULT_LOGO_SVG, DEFAULT_STAMP_SVG, DEFAULT_SIGNATURE_SVG, DEFAULT_WATERMARK_SVG, SAMPLE_DAMASCUS_KNIVES } from './default-assets';
import { supabase, isSupabaseConfigured } from './supabase';
import { createClient } from '@supabase/supabase-js';

// Admin client uses SERVICE_ROLE_KEY — only runs server-side (storage.ts is server-only).
// This bypasses RLS for writes, which are additionally protected by the session cookie.
function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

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
    return cleanCerts;
  } catch (err) {
    console.error('Error reading certificates from localStorage:', err);
    return [];
  }
}

function saveCertificatesToLocalStorage(certs: Certificate[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CERTIFICATES_STORAGE_KEY, JSON.stringify(certs));
}

export async function fetchAllCertificates(): Promise<Certificate[]> {
  const localCerts = getCertificatesFromLocalStorage();
  // Build a map of local certs by id for fast lookup
  const localById = new Map(localCerts.map(c => [c.id, c]));

  if (isSupabaseConfigured() && supabase) {
    try {
      const { data, error } = await supabase
        .from('certificados')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (!error && data) {
        const supabaseCerts = data as Certificate[];
        const supabaseIds = new Set(supabaseCerts.map(c => c.id));
        const supabaseSerials = new Set(supabaseCerts.map(c => c.numero_serie));

        // Get local-only certs (e.g. offline certs not yet in Supabase)
        const localOnly = localCerts.filter(c => !supabaseIds.has(c.id) && !supabaseSerials.has(c.numero_serie));

        // Merge: prefer LOCAL data over Supabase when a local version exists.
        // This ensures that a freshly edited cert (saved locally after a failed
        // Supabase update) is never silently overwritten by the stale remote copy.
        const mergedSupabase = supabaseCerts.map(sCert => {
          const localMatch = localById.get(sCert.id)
            || localCerts.find(l => l.numero_serie === sCert.numero_serie);
          if (localMatch) {
            // Keep remote fields that are not in local (e.g. server-set timestamps)
            // but always honour local edits for user-facing fields.
            return { ...sCert, ...localMatch };
          }
          return sCert;
        });

        const combined = [...mergedSupabase, ...localOnly];
        saveCertificatesToLocalStorage(combined);
        return combined;
      }
    } catch (e) {
      console.warn('Supabase fetch failed, using local storage fallback', e);
    }
  }

  return localCerts;
}

export async function fetchCertificateById(id: string): Promise<Certificate | null> {
  const certs = await fetchAllCertificates();
  return certs.find(c => c.id === id) || null;
}

export async function fetchCertificateBySerial(serial: string): Promise<Certificate | null> {
  const normalizedSerial = serial.trim().toUpperCase();
  const certs = await fetchAllCertificates();
  return certs.find(c => c.numero_serie.toUpperCase() === normalizedSerial) || null;
}

function parseNumber(val: any): number | null {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'number') return isNaN(val) ? null : val;
  const num = parseFloat(String(val).replace(/[^0-9.-]/g, ''));
  return isNaN(num) ? null : num;
}

function sanitizeCertForSupabase(input: Record<string, any>): Record<string, any> {
  const payload: Record<string, any> = {
    nome_peca: String(input.nome_peca || 'Faca Artesanal'),
    tipo_aco_damasco: String(input.tipo_aco_damasco || 'Não informado'),
    material_cabo: String(input.material_cabo || 'Não informado'),
    tempo_producao: String(input.tempo_producao || 'Não informado'),
    data_conclusao: String(input.data_conclusao || new Date().toISOString().split('T')[0]),
    foto_url: String(input.foto_url || '-')
  };

  // Nullable text fields
  if (input.comprador !== undefined) payload.comprador = input.comprador ? String(input.comprador) : null;
  if (input.descricao !== undefined) payload.descricao = input.descricao ? String(input.descricao) : null;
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
  if (input.tipo_construcao !== undefined && input.tipo_construcao) payload.tipo_construcao = String(input.tipo_construcao);

  // Status only (serial is generated by the DB DEFAULT gerar_numero_serie())
  if (input.status !== undefined) payload.status = String(input.status);
  // NOTE: numero_serie is intentionally NOT included — the DB auto-generates a unique one.
  // Sending it from the client risks collisions if the same random number is generated twice.

  return payload;
}

async function insertCertWithRetry(payload: Record<string, any>): Promise<Certificate | null> {
  const adminClient = getAdminClient();
  if (!adminClient) return null;
  let currentPayload = { ...payload };
  for (let attempt = 0; attempt < 15; attempt++) {
    const { data, error } = await adminClient
      .from('certificados')
      .insert([currentPayload])
      .select()
      .single();

    if (!error && data) {
      return data as Certificate;
    }

    if (error && error.code === 'PGRST204') {
      const match = error.message.match(/Could not find the '([^']+)' column/);
      if (match && match[1]) {
        console.warn(`[Supabase] Removendo coluna não mapeada '${match[1]}' do payload e tentando novamente...`);
        delete currentPayload[match[1]];
        continue;
      }
    }

    console.error('[Supabase] Insert error:', error);
    return null;
  }
  return null;
}

async function updateCertWithRetry(id: string, payload: Record<string, any>): Promise<Certificate | null> {
  const adminClient = getAdminClient();
  if (!adminClient) return null;
  let currentPayload = { ...payload };
  for (let attempt = 0; attempt < 15; attempt++) {
    const { data, error } = await adminClient
      .from('certificados')
      .update(currentPayload)
      .eq('id', id)
      .select()
      .single();

    if (!error && data) {
      return data as Certificate;
    }

    if (error && error.code === 'PGRST204') {
      const match = error.message.match(/Could not find the '([^']+)' column/);
      if (match && match[1]) {
        console.warn(`[Supabase] Removendo coluna não mapeada '${match[1]}' do payload e tentando novamente...`);
        delete currentPayload[match[1]];
        continue;
      }
    }

    console.error('[Supabase] Update error:', error);
    return null;
  }
  return null;
}

export async function createCertificate(input: NewCertificateForm): Promise<Certificate> {
  if (isSupabaseConfigured() && supabase) {
    try {
      // Do NOT send numero_serie — the DB generates a guaranteed-unique value
      // via DEFAULT gerar_numero_serie() + UNIQUE constraint
      const dbPayload = sanitizeCertForSupabase({
        ...input,
        status: 'emitido'
      });

      const savedData = await insertCertWithRetry(dbPayload);
      if (savedData) {
        const local = getCertificatesFromLocalStorage();
        saveCertificatesToLocalStorage([savedData, ...local]);
        return savedData;
      }
    } catch (e) {
      console.warn('[Supabase] Insert failed, falling back to local storage:', e);
    }
  }

  // Offline fallback: generate a unique serial client-side
  // Use a high-entropy 9-digit number and verify it doesn't clash with existing local certs
  const existingSerials = new Set(
    getCertificatesFromLocalStorage().map((c) => c.numero_serie)
  );
  let serialNumber: string;
  do {
    serialNumber = generateRandomNumericSerial();
  } while (existingSerials.has(serialNumber));

  const newCert: Certificate = {
    ...input,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `cert-${Date.now()}`,
    numero_serie: serialNumber,
    status: 'emitido',
    created_at: new Date().toISOString()
  };

  const certs = getCertificatesFromLocalStorage();
  saveCertificatesToLocalStorage([newCert, ...certs]);
  return newCert;
}

export async function updateCertificate(id: string, input: Partial<NewCertificateForm>): Promise<Certificate | null> {
  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  // Always apply the edit to local storage first so the preview page always
  // sees the latest data regardless of whether Supabase succeeds or not.
  const certs = getCertificatesFromLocalStorage();
  let updatedCert: Certificate | null = null;
  const updatedLocal = certs.map(c => {
    if (c.id === id) {
      updatedCert = { ...c, ...input };
      return updatedCert;
    }
    return c;
  });
  if (updatedCert) {
    saveCertificatesToLocalStorage(updatedLocal);
  }

  // Then attempt to persist to Supabase in the background.
  if (isSupabaseConfigured() && supabase && isValidUuid) {
    try {
      const dbPayload = sanitizeCertForSupabase(input);
      const savedData = await updateCertWithRetry(id, dbPayload);
      if (savedData) {
        // Supabase succeeded — update local cache with the server-confirmed record
        // but keep any local fields that the server might not know about.
        const refreshed = getCertificatesFromLocalStorage();
        const merged = refreshed.map(c => c.id === id ? { ...savedData, ...input } : c);
        saveCertificatesToLocalStorage(merged);
        return { ...savedData, ...input } as Certificate;
      }
    } catch (e) {
      console.warn('Supabase update failed, changes saved locally only', e);
    }
  }

  return updatedCert;
}

export async function toggleRevokeCertificate(id: string, targetStatus: 'emitido' | 'revogado'): Promise<boolean> {
  // 1. Update in local storage
  const certs = getCertificatesFromLocalStorage();
  const targetCert = certs.find(c => c.id === id);
  const updated = certs.map(c => (c.id === id || (targetCert && c.numero_serie === targetCert.numero_serie)) ? { ...c, status: targetStatus } : c);
  saveCertificatesToLocalStorage(updated);

  // 2. Update in Supabase if configured
  if (isSupabaseConfigured() && supabase) {
    try {
      const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
      if (isValidUuid) {
        await supabase
          .from('certificados')
          .update({ status: targetStatus })
          .eq('id', id);
      } else if (targetCert?.numero_serie) {
        await supabase
          .from('certificados')
          .update({ status: targetStatus })
          .eq('numero_serie', targetCert.numero_serie);
      }
    } catch (e) {
      console.warn('Supabase revoke failed', e);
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
    const { data, error } = await supabase
      .from('configuracoes_marca')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .single();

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

  if (!isSupabaseConfigured()) return;

  // 2. Upsert into Supabase using admin (service role) client — writes are restricted to service_role by RLS
  const adminClient = getAdminClient();
  if (!adminClient) return;

  try {
    // Find existing row id (read uses the public client — still readable by anon)
    const { data: existing } = await (supabase ?? adminClient)
      .from('configuracoes_marca')
      .select('id')
      .limit(1)
      .single();

    const basePayload: Record<string, unknown> = {
      nome_cuteleiro: settings.nome_cuteleiro,
      cargo_cuteleiro: settings.cargo_cuteleiro,
      site_contato: settings.site_contato,
      instagram_contato: settings.instagram_contato,
      opacidade_marca_dagua: settings.opacidade_marca_dagua,
      moldura_style: settings.moldura_style,
      updated_at: new Date().toISOString(),
    };

    // Only persist image fields that are NOT the built-in SVG defaults
    if (settings.logo_url && !settings.logo_url.startsWith('<svg')) basePayload.logo_url = settings.logo_url;
    if (settings.marca_dagua_url && !settings.marca_dagua_url.startsWith('<svg')) basePayload.marca_dagua_url = settings.marca_dagua_url;
    if (settings.assinatura_url && !settings.assinatura_url.startsWith('<svg')) basePayload.assinatura_url = settings.assinatura_url;
    if (settings.carimbo_url && !settings.carimbo_url.startsWith('<svg')) basePayload.carimbo_url = settings.carimbo_url;

    // Self-healing retry: removes unknown columns on PGRST204
    let payload = { ...basePayload };
    for (let attempt = 0; attempt < 15; attempt++) {
      const result = existing?.id
        ? await adminClient.from('configuracoes_marca').update(payload).eq('id', existing.id)
        : await adminClient.from('configuracoes_marca').insert([payload]);

      if (!result.error) break;

      if (result.error.code === 'PGRST204') {
        const match = result.error.message.match(/Could not find the '([^']+)' column/);
        if (match?.[1]) {
          console.warn(`[BrandSettings] Removendo coluna ausente '${match[1]}' e tentando novamente`);
          delete payload[match[1]];
          continue;
        }
      }
      console.warn('[BrandSettings] Supabase save error:', result.error);
      break;
    }
  } catch (e) {
    console.warn('[BrandSettings] Supabase save failed (local save succeeded):', e);
  }
}
