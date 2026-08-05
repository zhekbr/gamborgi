import { createClient } from '@supabase/supabase-js';

const url = 'https://nltokdqdnmnntgbvuhqu.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdG9rZHFkbm1ubnRnYnZ1aHF1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTgwNzE4MywiZXhwIjoyMTAxMzgzMTgzfQ.Dywr3sH1Gmm9zo1wq7yx2jqvTqCe_dB89w2max2QUuw';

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
