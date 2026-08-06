-- ============================================================
-- MIGRATION SUPABASE - MARCO GAMBORGI CUTELARIA
-- Adiciona colunas extras do formulário e ajusta restrições
-- ============================================================

ALTER TABLE certificados 
  ADD COLUMN IF NOT EXISTS modelo TEXT,
  ADD COLUMN IF NOT EXISTS desbaste TEXT,
  ADD COLUMN IF NOT EXISTS tipo_construcao TEXT,
  ADD COLUMN IF NOT EXISTS tamanho_total_pol NUMERIC,
  ADD COLUMN IF NOT EXISTS tamanho_lamina_pol NUMERIC;

-- Flexibilizar restrições NOT NULL para permitir criação de rascunhos / campos não preenchidos
ALTER TABLE certificados 
  ALTER COLUMN tipo_aco_damasco DROP NOT NULL,
  ALTER COLUMN material_cabo DROP NOT NULL,
  ALTER COLUMN tempo_producao DROP NOT NULL,
  ALTER COLUMN data_conclusao DROP NOT NULL,
  ALTER COLUMN foto_url DROP NOT NULL;
