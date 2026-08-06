-- Adicionar colunas faltantes e politicas de DELETE para configuracoes_marca
-- Rodar no painel SQL do Supabase

ALTER TABLE configuracoes_marca
  ADD COLUMN IF NOT EXISTS moldura_style TEXT DEFAULT 'classic_gold',
  ADD COLUMN IF NOT EXISTS instagram_contato TEXT DEFAULT '@marcogamborgicutelaria';

-- Politica DELETE
CREATE POLICY IF NOT EXISTS "Permitir delete de configuracoes da marca"
ON configuracoes_marca FOR DELETE USING (true);

-- Garantir upsert sem duplicatas: inserir linha padrao se nao existir
INSERT INTO configuracoes_marca (
  nome_cuteleiro, cargo_cuteleiro, site_contato, instagram_contato,
  opacidade_marca_dagua, moldura_style
)
SELECT
  'Marco Gamborgi', 'Mestre Cuteleiro',
  'www.marcogamborgi.com.br', '@marcogamborgicutelaria',
  0.10, 'classic_gold'
WHERE NOT EXISTS (SELECT 1 FROM configuracoes_marca);
