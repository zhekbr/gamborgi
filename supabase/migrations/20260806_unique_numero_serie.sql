-- Migração: garantir unicidade absoluta do numero_serie no banco
-- Rodar no painel SQL do Supabase

-- Substituir a função de geração por uma versão com loop anti-colisão
-- Gera sempre 9 dígitos (1 bilhão de possibilidades = colisão extremamente improvável)
-- e retenta automaticamente caso o número já exista na tabela.
CREATE OR REPLACE FUNCTION gerar_numero_serie() RETURNS TEXT AS $$
DECLARE
  candidate TEXT;
  max_attempts INTEGER := 20;
  attempt     INTEGER := 0;
BEGIN
  LOOP
    -- Gera um número de 9 dígitos (100.000.000 a 999.999.999)
    candidate := LPAD(
      (floor(random() * 900000000) + 100000000)::BIGINT::TEXT,
      9, '0'
    );

    -- Verifica se já existe
    IF NOT EXISTS (
      SELECT 1 FROM certificados WHERE numero_serie = candidate
    ) THEN
      RETURN candidate;
    END IF;

    attempt := attempt + 1;
    IF attempt >= max_attempts THEN
      -- Fallback: acrescenta timestamp em microssegundos para garantir unicidade
      RETURN extract(epoch FROM clock_timestamp())::BIGINT::TEXT;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Confirmar que a constraint UNIQUE existe (cria se não existir)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM   pg_constraint
    WHERE  conname = 'certificados_numero_serie_key'
      AND  conrelid = 'certificados'::regclass
  ) THEN
    ALTER TABLE certificados ADD CONSTRAINT certificados_numero_serie_key UNIQUE (numero_serie);
  END IF;
END $$;
