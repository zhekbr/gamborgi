import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.');
  process.exit(1);
}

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
