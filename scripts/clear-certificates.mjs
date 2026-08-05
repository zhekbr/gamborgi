import { createClient } from '@supabase/supabase-js';

const url = 'https://nltokdqdnmnntgbvuhqu.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdG9rZHFkbm1ubnRnYnZ1aHF1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTgwNzE4MywiZXhwIjoyMTAxMzgzMTgzfQ.Dywr3sH1Gmm9zo1wq7yx2jqvTqCe_dB89w2max2QUuw';

const supabase = createClient(url, serviceKey);

async function clearAllCertificates() {
  console.log('Apagando todos os certificados do banco Supabase para produção...');
  const { data, error } = await supabase
    .from('certificados')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000'); // Deletes all rows

  if (error) {
    console.error('Erro ao deletar certificados:', error.message);
  } else {
    console.log('Todos os certificados foram apagados do Supabase com sucesso!');
  }
}

clearAllCertificates();
