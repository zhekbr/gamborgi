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

-- Sequence & Serial Generator Function (5 to 9 random digits, numeric only)
CREATE OR REPLACE FUNCTION gerar_numero_serie() RETURNS TEXT AS $$
DECLARE
  len INTEGER;
  min_val BIGINT;
  max_val BIGINT;
  res BIGINT;
BEGIN
  len := floor(random() * 5) + 5; -- 5 a 9 digitos
  min_val := (10 ^ (len - 1))::BIGINT;
  max_val := (10 ^ len - 1)::BIGINT;
  res := floor(min_val + random() * (max_val - min_val + 1))::BIGINT;
  RETURN res::TEXT;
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
  tipo_aco_damasco TEXT NOT NULL,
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
  material_cabo TEXT NOT NULL,
  material_bainha TEXT,
  tratamento_termico TEXT,
  acabamento TEXT,
  tempo_producao TEXT NOT NULL,
  data_conclusao DATE NOT NULL DEFAULT CURRENT_DATE,
  edicao TEXT,
  foto_url TEXT NOT NULL,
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
