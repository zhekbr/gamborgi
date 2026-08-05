import { createClient } from '@supabase/supabase-js';

const url = 'https://nltokdqdnmnntgbvuhqu.supabase.co';
const serviceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5sdG9rZHFkbm1ubnRnYnZ1aHF1Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NTgwNzE4MywiZXhwIjoyMTAxMzgzMTgzfQ.Dywr3sH1Gmm9zo1wq7yx2jqvTqCe_dB89w2max2QUuw';

const supabase = createClient(url, serviceKey);

const SAMPLE_KNIVES = [
  {
    numero_serie: 'DMC-2026-0001-A9F2',
    nome_peca: 'Chef Executive Damasco Feather Pattern',
    comprador: 'Dr. Carlos Eduardo Silveira',
    descricao: 'Faca de Chef de altíssimo padrão forjada artesanalmente com padrão Feather (Pena) em aços 1095 e 15N20. Ergonomia perfeita com centro de gravidade no gavião.',
    tipo_aco_damasco: 'Feather (Pena)',
    numero_camadas: 320,
    comprimento_total_cm: 37,
    comprimento_lamina_cm: 24,
    espessura_mm: 4.5,
    peso_g: 290,
    dureza_hrc: 61,
    material_cabo: 'Jacarandá da Bahia & Anéis em Latão',
    material_bainha: 'Couro Bovino Sola 4mm Moldado',
    tratamento_termico: 'Têmpera Seletiva com Revenimento Duplo',
    acabamento: 'Revelação de Damasco em Cloreto Férrico & Polimento Acetinado',
    tempo_producao: '45 dias',
    data_conclusao: '2026-08-01',
    edicao: 'Peça Única (#01/01)',
    foto_url: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?q=80&w=1000&auto=format&fit=crop',
    observacoes: 'Acompanha estojo personalizado em madeira nobre e certificado com gravação a laser.',
    status: 'emitido'
  },
  {
    numero_serie: 'DMC-2026-0002-K7X2',
    nome_peca: 'Bowie Custom Twist Damascus 10"',
    comprador: 'Roberto Fontana',
    descricao: 'Bowie robusta de caça e coleção com padrão Twist torcido a quente. Guarda dupla ricamente usinada e dorso mosqueado no estilo vine filework.',
    tipo_aco_damasco: 'Twist (Torcido)',
    numero_camadas: 240,
    comprimento_total_cm: 39,
    comprimento_lamina_cm: 25.4,
    espessura_mm: 5.5,
    peso_g: 420,
    dureza_hrc: 60,
    material_cabo: 'Chifre de Cervo Axis com Guarda Dupla em Inox',
    material_bainha: 'Couro de Búfalo Costurado a Mão',
    tratamento_termico: 'Têmpera Integral Criogênica',
    acabamento: 'Fosfatizado com Contraste Profundo',
    tempo_producao: '38 dias',
    data_conclusao: '2026-07-28',
    edicao: 'Série Colecionadores 2026',
    foto_url: 'https://images.unsplash.com/photo-1589118949245-7d38baf380d6?q=80&w=1000&auto=format&fit=crop',
    observacoes: 'Peça concebida para uso extremo e exibição.',
    status: 'emitido'
  },
  {
    numero_serie: 'DMC-2026-0003-M4P9',
    nome_peca: 'Faca Gaúcha Integral Mosaico Star',
    comprador: 'Mateus Alcantara',
    descricao: 'Tradicional faca gaúcha com colarinho integral forjado no próprio bloco de Damasco Mosaico. Geometria de lâmina flat grind impecável.',
    tipo_aco_damasco: 'Mosaico (Mosaic Damascus)',
    numero_camadas: 480,
    comprimento_total_cm: 34.5,
    comprimento_lamina_cm: 22,
    espessura_mm: 4.0,
    peso_g: 260,
    dureza_hrc: 59,
    material_cabo: 'Ébano do Gabão com Pinos Mosaico em Cobre',
    material_bainha: 'Picaza Tradicional em Prata e Couro',
    tratamento_termico: 'Têmpera Seletiva em Óleo Quente',
    acabamento: 'Espelhado e Revelado',
    tempo_producao: '50 dias',
    data_conclusao: '2026-07-20',
    edicao: 'Edição Especial Ouro',
    foto_url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1000&auto=format&fit=crop',
    observacoes: 'Inclui bainha picaza artesanal desenvolvida sob medida.',
    status: 'emitido'
  }
];

async function seed() {
  console.log('Seeding initial data into Supabase...');

  // 1. Cuteleiros profile
  const { data: cuteleiro, error: errC } = await supabase
    .from('cuteleiros')
    .upsert({
      nome: 'Marco Gamborgi',
      email: 'contato@marcogamborgi.com.br',
      cargo: 'Mestre Cuteleiro'
    }, { onConflict: 'email' })
    .select()
    .single();

  if (errC) console.log('Cuteleiros upsert notice:', errC.message);
  else console.log('Cuteleiro profile initialized:', cuteleiro?.nome);

  // 2. Initial Certificados
  for (const cert of SAMPLE_KNIVES) {
    const { error } = await supabase
      .from('certificados')
      .upsert({
        ...cert,
        cuteleiro_id: cuteleiro?.id
      }, { onConflict: 'numero_serie' });

    if (error) console.log(`Notice seeding ${cert.numero_serie}:`, error.message);
    else console.log(`Certificate ${cert.numero_serie} seeded successfully!`);
  }

  console.log('Seeding process complete!');
}

seed();
