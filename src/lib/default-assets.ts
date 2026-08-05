// Default SVG & Graphic Assets for Marco Gamborgi Cutelaria Artesanal

export const DEFAULT_LOGO_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 160" width="600" height="160">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fdf9ea"/>
      <stop offset="35%" stop-color="#e5c158"/>
      <stop offset="70%" stop-color="#d4af37"/>
      <stop offset="100%" stop-color="#aa8425"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.5"/>
    </filter>
  </defs>
  <g transform="translate(40, 20)">
    <!-- Knife Emblem / Monogram -->
    <path d="M40,15 L75,45 L60,105 L40,120 L20,105 L5,45 Z" fill="url(#goldGrad)" opacity="0.15"/>
    <path d="M40,5 L70,35 L60,95 L40,115 L20,95 L10,35 Z" fill="none" stroke="url(#goldGrad)" stroke-width="2.5"/>
    <path d="M40,12 L40,108 M25,45 C35,35 45,35 55,45 M22,65 C35,55 45,55 58,65" fill="none" stroke="url(#goldGrad)" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="40" cy="18" r="3.5" fill="url(#goldGrad)"/>
  </g>
  <g transform="translate(130, 48)">
    <text x="0" y="32" font-family="'Cinzel', 'Georgia', serif" font-size="34" font-weight="700" letter-spacing="6" fill="url(#goldGrad)" filter="url(#shadow)">MARCO GAMBORGI</text>
    <text x="3" y="60" font-family="'Inter', sans-serif" font-size="13" font-weight="500" letter-spacing="10" fill="#c5a03c">CUTELARIA ARTESANAL • DAMASCO</text>
  </g>
</svg>
`)}`;

export const DEFAULT_STAMP_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="stampRed" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#b91c1c"/>
      <stop offset="50%" stop-color="#991b1b"/>
      <stop offset="100%" stop-color="#7f1d1d"/>
    </linearGradient>
    <linearGradient id="stampGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fef08a"/>
      <stop offset="50%" stop-color="#eab308"/>
      <stop offset="100%" stop-color="#ca8a04"/>
    </linearGradient>
  </defs>
  <circle cx="100" cy="100" r="92" fill="none" stroke="url(#stampRed)" stroke-width="4" stroke-dasharray="8 4" opacity="0.85"/>
  <circle cx="100" cy="100" r="84" fill="none" stroke="url(#stampRed)" stroke-width="2.5"/>
  <circle cx="100" cy="100" r="64" fill="none" stroke="url(#stampRed)" stroke-width="1.5"/>
  
  <path id="textPathTop" d="M 28 100 A 72 72 0 0 1 172 100" fill="none"/>
  <path id="textPathBottom" d="M 172 100 A 72 72 0 0 1 28 100" fill="none"/>
  
  <text font-family="'Cinzel', serif" font-size="12" font-weight="bold" fill="#991b1b" letter-spacing="2">
    <textPath href="#textPathTop" startOffset="50%" text-anchor="middle">MARCO GAMBORGI</textPath>
  </text>
  <text font-family="'Inter', sans-serif" font-size="10" font-weight="600" fill="#991b1b" letter-spacing="1.5">
    <textPath href="#textPathBottom" startOffset="50%" text-anchor="middle">• MESTRE CUTELEIRO •</textPath>
  </text>
  
  <!-- Center Emblem -->
  <g transform="translate(100, 100) scale(0.8)">
    <path d="M-15,-25 L15,-25 L20,0 L0,30 L-20,0 Z" fill="none" stroke="#991b1b" stroke-width="2"/>
    <path d="M0,-30 L0,25 M-15,-10 L15,-10" stroke="#991b1b" stroke-width="2"/>
    <circle cx="0" cy="0" r="4" fill="#991b1b"/>
  </g>
  
  <text x="100" y="145" font-family="'Cinzel', serif" font-size="9" font-weight="bold" text-anchor="middle" fill="#7f1d1d" letter-spacing="3">AUTÊNTICO</text>
</svg>
`)}`;

export const DEFAULT_SIGNATURE_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 350 120" width="350" height="120">
  <path d="M 30,75 C 40,30 65,15 80,45 C 90,65 105,75 125,50 C 145,25 130,10 115,30 C 105,45 135,90 160,65 C 180,45 195,35 210,60 C 220,75 235,80 250,55 C 265,30 280,40 295,65 C 310,85 330,70 340,60" fill="none" stroke="#1e293b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 50,85 C 90,80 170,82 270,78" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/>
  <text x="175" y="108" font-family="'Cinzel', Georgia, serif" font-size="14" font-weight="600" text-anchor="middle" fill="#334155" letter-spacing="1">Marco Gamborgi</text>
</svg>
`)}`;

export const DEFAULT_WATERMARK_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
  <g fill="none" stroke="#d4af37" stroke-width="2" opacity="0.12" transform="translate(400, 400)">
    <circle r="360" stroke-width="4"/>
    <circle r="340" stroke-dasharray="12 6"/>
    <circle r="260" stroke-width="2"/>
    <circle r="240"/>
    <!-- Damascus Blade Monogram Cross -->
    <path d="M-180,0 L180,0 M0,-180 L0,180" stroke-width="3"/>
    <path d="M-120,-120 L120,120 M-120,120 L120,-120" stroke-width="1.5" stroke-dasharray="8 4"/>
    <!-- Damascus Waves -->
    <path d="M-220,-80 C-100,-140 100,-20 220,-80 C100,-140 -100,-20 -220,-80 Z"/>
    <path d="M-220,80 C-100,20 100,140 220,80 C100,20 -100,140 -220,80 Z"/>
    <text y="20" font-family="'Cinzel', serif" font-size="72" font-weight="bold" text-anchor="middle" fill="#d4af37" stroke="none" letter-spacing="12">MG</text>
  </g>
</svg>
`)}`;

export const SAMPLE_DAMASCUS_KNIVES = [
  {
    name: "Chef Executive Damasco Feather Pattern",
    image: "https://images.unsplash.com/photo-1593618998160-e34014e67546?q=80&w=1000&auto=format&fit=crop",
    type: "Feather (Pena)",
    layers: 320,
    bladeCm: 24,
    totalCm: 37,
    tamanhoLaminaPol: 9.5,
    tamanhoTotalPol: 14.5,
    thickness: 4.5,
    weight: 290,
    hrc: 61,
    modelo: "Chef",
    desbaste: "Full-Flat",
    tempera: "Seletiva",
    tipoConstrucao: "Integral Hidden-Tang",
    handle: "Jacarandá da Bahia & Anéis em Latão",
    sheath: "Couro Bovino Sola 4mm Moldado",
    heat: "Têmpera Seletiva com Revenimento Duplo",
    finish: "Acetinado & Revelado",
    time: "45 dias",
    edicao: "94821",
    buyer: "Dr. Carlos Eduardo Silveira",
    desc: "Faca de Chef de altíssimo padrão forjada artesanalmente com padrão Feather (Pena) em aços 1095 e 15N20. Ergonomia perfeita com centro de gravidade no gavião.",
    notes: "Acompanha estojo personalizado em madeira nobre e certificado com gravação a laser."
  },
  {
    name: "Bowie Custom Twist Damascus 10\"",
    image: "https://images.unsplash.com/photo-1589118949245-7d38baf380d6?q=80&w=1000&auto=format&fit=crop",
    type: "Twist (Torcido)",
    layers: 240,
    bladeCm: 25.4,
    totalCm: 39,
    tamanhoLaminaPol: 10,
    tamanhoTotalPol: 15.3,
    thickness: 5.5,
    weight: 420,
    hrc: 60,
    modelo: "Bowie",
    desbaste: "Convex",
    tempera: "Integral",
    tipoConstrucao: "Full-Tang",
    handle: "Chifre de Cervo Axis com Guarda Dupla em Inox",
    sheath: "Couro de Búfalo Costurado a Mão",
    heat: "Têmpera Integral Criogênica",
    finish: "Fosfatozido com Contraste Profundo",
    time: "38 dias",
    edicao: "739201",
    buyer: "Roberto Fontana",
    desc: "Bowie robusta de caça e coleção com padrão Twist torcido a quente. Guarda dupla ricamente usinada e dorso mosqueado no estilo vine filework.",
    notes: "Peça concebida para uso extremo e exibição."
  },
  {
    name: "Faca Gaúcha Integral Mosaico Star",
    image: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1000&auto=format&fit=crop",
    type: "Mosaico (Mosaic Damascus)",
    layers: 480,
    bladeCm: 22,
    totalCm: 34.5,
    tamanhoLaminaPol: 8.6,
    tamanhoTotalPol: 13.5,
    thickness: 4.0,
    weight: 260,
    hrc: 59,
    modelo: "Gaúcha",
    desbaste: "Parcial-Flat",
    tempera: "Seletiva",
    tipoConstrucao: "Integral Full-Tang",
    handle: "Ébano do Gabão com Pinos Mosaico em Cobre",
    sheath: "Couro Bovino com Detalhes em Prata",
    heat: "Têmpera Seletiva em Óleo Quente",
    finish: "Polido",
    time: "50 dias",
    edicao: "482019",
    buyer: "Mateus Alcantara",
    desc: "Tradicional faca gaúcha com colarinho integral forjado no próprio bloco de Damasco Mosaico. Geometria de lâmina flat grind impecável.",
    notes: "Inclui bainha picaza artesanal desenvolvida sob medida."
  }
];
