export type DamascusPattern = 
  | 'Twist (Torcido)'
  | 'Random (Aleatório)'
  | 'Ladder (Escada)'
  | 'Raindrop (Gota de Chuva)'
  | 'Feather (Pena)'
  | 'Mosaico (Mosaic Damascus)'
  | 'San Mai Damasco'
  | 'Outro';

export type CertificateStatus = 'emitido' | 'revogado';

export const MODELO_OPTIONS = [
  'Gaúcha',
  'Chef',
  'Churrasco',
  'Utilitária',
  'Campeira',
  'Bushcraft',
  'Adaga',
  'Luta',
  'Espada',
  'Hunter',
  'Bowie',
  'EDC',
  'Mini'
] as const;

export const DESBASTE_OPTIONS = [
  'Hollow',
  'Full-Flat',
  'Scandi',
  'Parcial-Flat',
  'Convex'
] as const;

export const TEMPERA_OPTIONS = [
  'Integral',
  'Seletiva'
] as const;

export const TIPO_CONSTRUCAO_OPTIONS = [
  'Integral Hidden-Tang',
  'Integral Full-Tang',
  'Full-Tang',
  'Montada'
] as const;

export const ACABAMENTO_OPTIONS = [
  'Polido',
  'Acetinado',
  'Oxidado',
  'Fosfatozido',
  'Stone-Washed',
  'Bruto de Forja'
] as const;

export const BAINHA_OPTIONS = [
  'Couro Bovino',
  'Couro de Búfalo',
  'Kydex',
  'Estojo',
  'Case'
] as const;

export interface Certificate {
  id: string;
  numero_serie: string;
  nome_peca: string;
  comprador?: string;
  descricao?: string;
  tipo_aco_damasco: string;
  numero_camadas?: number;
  comprimento_total_cm?: number;
  comprimento_lamina_cm?: number;
  tamanho_total_pol?: number;
  tamanho_lamina_pol?: number;
  espessura_mm?: number;
  peso_g?: number;
  dureza_hrc?: number;
  modelo?: string;
  desbaste?: string;
  tempera?: string;
  tipo_construcao?: string;
  material_cabo: string;
  material_bainha?: string;
  tratamento_termico?: string;
  acabamento?: string;
  tempo_producao?: string;
  data_conclusao: string;
  edicao?: string;
  foto_url: string;
  observacoes?: string;
  status: CertificateStatus;
  created_at: string;
}

export interface BrandSettings {
  id?: string;
  logo_url: string;
  moldura_style: 'classic_gold' | 'minimalist_dark' | 'vintage_craftsman' | 'custom';
  custom_moldura_url?: string;
  marca_dagua_url: string;
  opacidade_marca_dagua: number;
  assinatura_url: string;
  carimbo_url: string;
  nome_cuteleiro: string;
  cargo_cuteleiro: string;
  site_contato: string;
  instagram_contato: string;
}

export type NewCertificateForm = Omit<Certificate, 'id' | 'numero_serie' | 'status' | 'created_at'>;
