import { createClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente.');
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

async function testConnection() {
  console.log('Testing Supabase connection...');
  try {
    const { data, error } = await supabase.from('certificados').select('*').limit(1);
    if (error) {
      console.log('Certificados table check:', error.message);
    } else {
      console.log('Certificados table exists! Row count:', data.length);
    }
  } catch (err) {
    console.error('Connection error:', err);
  }
}

testConnection();
