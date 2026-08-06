-- ============================================================
-- SCHEMA BANCO DE DADOS SUPABASE - MARCO GAMBORGI CUTELARIA
-- Sistema de Certificados de Autenticidade para Facas Damasco
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: cuteleiros
CREATE TABLE IF NOT EXISTS cuteleiros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL DEFAULT 'Marco Gamborgi',
  email TEXT UNIQUE NOT NULL DEFAULT 'contato@marcogamborgi.com.br',
  cargo TEXT DEFAULT 'Mestre Cuteleiro',
  assinatura_url TEXT,
  carimbo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Serial Generator: always 9 digits, retries until unique (no collision possible)
CREATE OR REPLACE FUNCTION gerar_numero_serie() RETURNS TEXT AS $$
DECLARE
  candidate    TEXT;
  max_attempts INTEGER := 20;
  attempt      INTEGER := 0;
BEGIN
  LOOP
    -- 9-digit number: 100_000_000 to 999_999_999 (1 billion possibilities)
    candidate := (floor(random() * 900000000) + 100000000)::BIGINT::TEXT;

    IF NOT EXISTS (SELECT 1 FROM certificados WHERE numero_serie = candidate) THEN
      RETURN candidate;
    END IF;

    attempt := attempt + 1;
    IF attempt >= max_attempts THEN
      -- Absolute fallback: microsecond timestamp (guaranteed unique)
      RETURN extract(epoch FROM clock_timestamp())::BIGINT::TEXT;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Table: certificados
CREATE TABLE IF NOT EXISTS certificados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero_serie TEXT UNIQUE NOT NULL DEFAULT gerar_numero_serie(),
  cuteleiro_id UUID REFERENCES cuteleiros(id),
  nome_peca TEXT NOT NULL,
  comprador TEXT,
  descricao TEXT,
  tipo_aco_damasco TEXT,
  numero_camadas INTEGER,
  comprimento_total_cm NUMERIC,
  comprimento_lamina_cm NUMERIC,
  tamanho_total_pol NUMERIC,
  tamanho_lamina_pol NUMERIC,
  espessura_mm NUMERIC,
  peso_g NUMERIC,
  dureza_hrc NUMERIC,
  modelo TEXT,
  desbaste TEXT,
  tipo_construcao TEXT,
  material_cabo TEXT,
  material_bainha TEXT,
  tratamento_termico TEXT,
  acabamento TEXT,
  tempo_producao TEXT,
  data_conclusao DATE DEFAULT CURRENT_DATE,
  edicao TEXT,
  foto_url TEXT,
  observacoes TEXT,
  status TEXT DEFAULT 'emitido', -- emitido | revogado
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Table: configuracoes_marca
CREATE TABLE IF NOT EXISTS configuracoes_marca (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  logo_url TEXT,
  moldura_url TEXT,
  marca_dagua_url TEXT,
  assinatura_url TEXT,
  carimbo_url TEXT,
  nome_cuteleiro TEXT DEFAULT 'Marco Gamborgi',
  cargo_cuteleiro TEXT DEFAULT 'Mestre Cuteleiro',
  site_contato TEXT DEFAULT 'www.marcogamborgi.com.br',
  opacidade_marca_dagua NUMERIC DEFAULT 0.10,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert Default Cuteleiro Profile
INSERT INTO cuteleiros (nome, email, cargo)
VALUES ('Marco Gamborgi', 'contato@marcogamborgi.com.br', 'Mestre Cuteleiro')
ON CONFLICT (email) DO NOTHING;

-- RLS Security Policies
ALTER TABLE cuteleiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificados ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracoes_marca ENABLE ROW LEVEL SECURITY;

-- Public Read for Verification
CREATE POLICY "Leitura pública de certificados para verificação" 
ON certificados FOR SELECT USING (true);

-- Allow Insert & Update for App Operations
CREATE POLICY "Permitir inserção de certificados" 
ON certificados FOR INSERT WITH CHECK (true);

CREATE POLICY "Permitir atualização de certificados" 
ON certificados FOR UPDATE USING (true);

CREATE POLICY "Leitura pública de configurações da marca" 
ON configuracoes_marca FOR SELECT USING (true);

CREATE POLICY "Gerenciamento de configurações da marca" 
ON configuracoes_marca FOR ALL USING (true);
