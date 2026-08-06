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

        // Get local-only certs (e.g. demo certs or offline certs)
        const localOnly = localCerts.filter(c => !supabaseIds.has(c.id) && !supabaseSerials.has(c.numero_serie));

        // Sync statuses between local storage and Supabase
        const mergedSupabase = supabaseCerts.map(sCert => {
          const localMatch = localCerts.find(l => l.id === sCert.id || l.numero_serie === sCert.numero_serie);
          if (localMatch && localMatch.status) {
            return { ...sCert, status: localMatch.status };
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

function sanitizeCertForSupabase(input: Record<string, any>): Record<string, any> {
  const allowedKeys = new Set([
    'nome_peca', 'comprador', 'descricao', 'tipo_aco_damasco', 'numero_camadas',
    'comprimento_total_cm', 'comprimento_lamina_cm', 'tamanho_total_pol', 'tamanho_lamina_pol',
    'espessura_mm', 'peso_g', 'dureza_hrc', 'modelo', 'desbaste', 'tipo_construcao',
    'material_cabo', 'material_bainha', 'tratamento_termico', 'acabamento', 'tempo_producao',
    'data_conclusao', 'edicao', 'foto_url', 'observacoes', 'status', 'numero_serie'
  ]);

  const payload: Record<string, any> = { tempo_producao: '' };
  for (const key of Object.keys(input)) {
    if (allowedKeys.has(key) && input[key] !== undefined) {
      payload[key] = input[key];
    }
  }

  if (!payload.tratamento_termico && input.tempera) {
    payload.tratamento_termico = input.tempera;
  }

  return payload;
}

export async function createCertificate(input: NewCertificateForm): Promise<Certificate> {
  const serialNumber = generateClientSerialNumber();
  
  const newCert: Certificate = {
    ...input,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `cert-${Date.now()}`,
    numero_serie: serialNumber,
    status: 'emitido',
    created_at: new Date().toISOString()
  };

  if (isSupabaseConfigured() && supabase) {
    try {
      const dbPayload = sanitizeCertForSupabase({
        ...input,
        numero_serie: serialNumber,
        status: 'emitido'
      });

      const { data, error } = await supabase
        .from('certificados')
        .insert([dbPayload])
        .select()
        .single();
        
      if (error) {
        console.error('Supabase insert error:', error);
      }
      if (!error && data) {
        const local = getCertificatesFromLocalStorage();
        saveCertificatesToLocalStorage([data as Certificate, ...local]);
        return data as Certificate;
      }
    } catch (e) {
      console.warn('Supabase insert failed, storing locally', e);
    }
  }

  // Save to local storage
  const certs = getCertificatesFromLocalStorage();
  const updated = [newCert, ...certs];
  saveCertificatesToLocalStorage(updated);
  return newCert;
}

export async function updateCertificate(id: string, input: Partial<NewCertificateForm>): Promise<Certificate | null> {
  const isValidUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

  if (isSupabaseConfigured() && supabase && isValidUuid) {
    try {
      const dbPayload = sanitizeCertForSupabase(input);
      // Remove fields not present in partial update unless explicitly defined
      delete dbPayload.tempo_producao;
      if (input.tratamento_termico || input.tempera) {
        dbPayload.tratamento_termico = input.tratamento_termico || input.tempera;
      }

      const { data, error } = await supabase
        .from('certificados')
        .update(dbPayload)
        .eq('id', id)
        .select()
        .single();
        
      if (error) {
        console.error('Supabase update error:', error);
      }
      if (!error && data) {
        const local = getCertificatesFromLocalStorage();
        const updatedLocal = local.map(c => c.id === id ? (data as Certificate) : c);
        saveCertificatesToLocalStorage(updatedLocal);
        return data as Certificate;
      }
    } catch (e) {
      console.warn('Supabase update failed, updating locally', e);
    }
  }

  // Update in local storage
  const certs = getCertificatesFromLocalStorage();
  let updatedCert: Certificate | null = null;
  const updated = certs.map(c => {
    if (c.id === id) {
      updatedCert = { ...c, ...input };
      return updatedCert;
    }
    return c;
  });
  
  if (updatedCert) {
    saveCertificatesToLocalStorage(updated);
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

export function fetchBrandSettings(): BrandSettings {
  if (typeof window === 'undefined') return DEFAULT_BRAND_SETTINGS;
  try {
    const raw = localStorage.getItem(BRAND_SETTINGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(BRAND_SETTINGS_STORAGE_KEY, JSON.stringify(DEFAULT_BRAND_SETTINGS));
      return DEFAULT_BRAND_SETTINGS;
    }
    return { ...DEFAULT_BRAND_SETTINGS, ...JSON.parse(raw) };
  } catch (err) {
    return DEFAULT_BRAND_SETTINGS;
  }
}

export function saveBrandSettings(settings: BrandSettings): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(BRAND_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
}
