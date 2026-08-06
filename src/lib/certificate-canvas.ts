// certificate-canvas.ts
// Draws the complete certificate onto an HTML Canvas, bypassing CSS/Tailwind issues.
// Output: 2100×1485 (A4 landscape at ~180 DPI equivalent)

import type { Certificate, BrandSettings } from './types';

const W = 2100;
const H = 1485;

// ─── Utilities ─────────────────────────────────────────────────────────────

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error('No src'));
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      // retry without crossOrigin (data URIs)
      const img2 = new Image();
      img2.onload = () => resolve(img2);
      img2.onerror = () => reject(new Error(`Failed: ${src.slice(0, 60)}`));
      img2.src = src;
    };
    img.src = src;
  });
}

async function getQRDataUrl(text: string): Promise<string> {
  const QRCode = (await import('qrcode')).default;
  return QRCode.toDataURL(text, { width: 200, margin: 1, color: { dark: '#000000', light: '#ffffff' } });
}

function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: {
    font?: string;
    color?: string;
    align?: CanvasTextAlign;
    maxWidth?: number;
  } = {}
) {
  ctx.save();
  if (opts.font) ctx.font = opts.font;
  if (opts.color) ctx.fillStyle = opts.color;
  if (opts.align) ctx.textAlign = opts.align;
  if (opts.maxWidth) {
    ctx.fillText(text, x, y, opts.maxWidth);
  } else {
    ctx.fillText(text, x, y);
  }
  ctx.restore();
}

function specRow(
  ctx: CanvasRenderingContext2D,
  label: string,
  value: string,
  x: number,
  y: number,
  colW: number
) {
  const midX = x + colW / 2 - 10;
  // label
  ctx.save();
  ctx.font = '26px Inter, Arial, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y, midX - x);
  // value
  ctx.font = 'bold 26px Inter, Arial, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'right';
  ctx.fillText(value, x + colW, y, colW / 2 + 10);
  // divider line
  ctx.strokeStyle = 'rgba(226,232,240,0.9)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 10);
  ctx.lineTo(x + colW, y + 10);
  ctx.stroke();
  ctx.restore();
}

// ─── Main Generator ────────────────────────────────────────────────────────

export async function generateCertificateCanvas(
  cert: Certificate,
  brand: BrandSettings,
  verifyUrl: string
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, W, H);

  // ── Outer border
  const BM = 36;
  ctx.strokeStyle = 'rgba(146,64,14,0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(BM, BM, W - BM * 2, H - BM * 2);

  // Inner border
  const BM2 = BM + 14;
  ctx.strokeStyle = 'rgba(180,83,9,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(BM2, BM2, W - BM2 * 2, H - BM2 * 2);

  // Corner ornaments
  const ornLen = 52;
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 4;
  const corners = [
    [BM, BM, ornLen, 0, BM, BM, 0, ornLen],
    [W - BM, BM, -ornLen, 0, W - BM, BM, 0, ornLen],
    [BM, H - BM, ornLen, 0, BM, H - BM, 0, -ornLen],
    [W - BM, H - BM, -ornLen, 0, W - BM, H - BM, 0, -ornLen],
  ];
  for (const [x1, y1, dx1, dy1, x2, y2, dx2, dy2] of corners) {
    ctx.beginPath();
    ctx.moveTo(x1 + dx1, y1 + dy1);
    ctx.lineTo(x1, y1);
    ctx.lineTo(x2 + dx2, y2 + dy2);
    ctx.stroke();
  }

  // Watermark
  if (brand.marca_dagua_url) {
    try {
      const wmImg = await loadImage(brand.marca_dagua_url);
      ctx.save();
      ctx.globalAlpha = brand.opacidade_marca_dagua ?? 0.08;
      const wmS = 560;
      ctx.drawImage(wmImg, (W - wmS) / 2, (H - wmS) / 2, wmS, wmS);
      ctx.restore();
    } catch (_) {}
  }

  // ── Content area
  const CX = BM2 + 24; // content left
  const CY = BM2 + 24; // content top
  const CW = W - CX * 2 + BM2 * 2 - 48; // content width  ≈ 1980
  // Actually simpler:
  const CONTENT_X = BM2 + 28;
  const CONTENT_Y = BM2 + 28;
  const CONTENT_W = W - (BM2 + 28) * 2;
  const CONTENT_H = H - (BM2 + 28) * 2;

  let curY = CONTENT_Y;

  // ══ HEADER ════════════════════════════════════════════
  const HEADER_H = 116;

  // Logo
  if (brand.logo_url) {
    try {
      const logoImg = await loadImage(brand.logo_url);
      const lh = 96;
      const lw = Math.min((logoImg.naturalWidth / logoImg.naturalHeight) * lh, 320);
      ctx.drawImage(logoImg, CONTENT_X, curY + 10, lw, lh);
    } catch (_) {}
  }

  // Certificate title block (right-aligned)
  const titleRight = CONTENT_X + CONTENT_W;
  drawText(ctx, 'DOCUMENTO OFICIAL DE GARANTIA & AUTENTICIDADE', titleRight, curY + 30, {
    font: '22px Inter, Arial, sans-serif',
    color: 'rgba(120,53,15,0.75)',
    align: 'right',
  });
  drawText(ctx, 'CERTIFICADO DE AUTENTICIDADE', titleRight, curY + 85, {
    font: 'bold 52px Georgia, "Times New Roman", serif',
    color: '#0f172a',
    align: 'right',
  });
  drawText(ctx, 'CUTELARIA ARTESANAL MARCO GAMBORGI', titleRight, curY + 116, {
    font: '600 24px Inter, Arial, sans-serif',
    color: '#78350f',
    align: 'right',
  });

  curY += HEADER_H + 14;

  // Header divider
  ctx.strokeStyle = 'rgba(146,64,14,0.2)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(CONTENT_X, curY);
  ctx.lineTo(CONTENT_X + CONTENT_W, curY);
  ctx.stroke();
  curY += 18;

  // ══ SERIAL BADGE BAR ══════════════════════════════════
  const BADGE_H = 68;
  ctx.fillStyle = 'rgba(120,53,15,0.04)';
  roundRect(ctx, CONTENT_X, curY, CONTENT_W, BADGE_H, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,64,14,0.15)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, CONTENT_X, curY, CONTENT_W, BADGE_H, 8);
  ctx.stroke();

  // Serial label
  drawText(ctx, 'Nº de Série:', CONTENT_X + 20, curY + 41, {
    font: 'bold 24px Inter, Arial, sans-serif',
    color: '#78350f',
  });

  // Serial pill
  const SBX = CONTENT_X + 172;
  ctx.fillStyle = 'rgba(253,230,138,0.7)';
  roundRect(ctx, SBX, curY + 10, 290, 44, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,64,14,0.4)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, SBX, curY + 10, 290, 44, 6);
  ctx.stroke();
  drawText(ctx, cert.numero_serie, SBX + 145, curY + 40, {
    font: 'bold 28px "Courier New", monospace',
    color: '#451a03',
    align: 'center',
  });

  if (cert.status === 'revogado') {
    ctx.fillStyle = '#dc2626';
    roundRect(ctx, SBX + 310, curY + 14, 230, 36, 4);
    ctx.fill();
    drawText(ctx, 'REVOGADO', SBX + 425, curY + 39, {
      font: 'bold 20px Inter, Arial, sans-serif',
      color: '#ffffff',
      align: 'center',
    });
  }

  // Buyer
  if (cert.comprador) {
    drawText(ctx, `Proprietário: ${cert.comprador}`, CONTENT_X + 500, curY + 28, {
      font: 'bold 23px Inter, Arial, sans-serif',
      color: '#0f172a',
    });
  }

  // Date (right)
  const dateStr = cert.data_conclusao
    ? new Date(cert.data_conclusao + 'T00:00:00').toLocaleDateString('pt-BR')
    : '-';
  drawText(ctx, `Data de Conclusão: ${dateStr}`, CONTENT_X + CONTENT_W - 20, curY + 44, {
    font: 'bold 23px Inter, Arial, sans-serif',
    color: '#0f172a',
    align: 'right',
  });

  curY += BADGE_H + 20;

  // ══ BODY (two-column) ═════════════════════════════════
  const FOOTER_H = 160;
  const BODY_H = H - curY - FOOTER_H - (BM2 + 28) - 10;

  const LEFT_W = Math.floor(CONTENT_W * 0.42);
  const RIGHT_X = CONTENT_X + LEFT_W + 28;
  const RIGHT_W = CONTENT_W - LEFT_W - 28;

  // ── LEFT: Photo + QR
  const QR_BLOCK_H = 130;
  const PHOTO_H = BODY_H - QR_BLOCK_H - 16;

  // Photo box
  ctx.fillStyle = '#f8fafc';
  roundRect(ctx, CONTENT_X, curY, LEFT_W, PHOTO_H, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,64,14,0.3)';
  ctx.lineWidth = 3;
  roundRect(ctx, CONTENT_X, curY, LEFT_W, PHOTO_H, 8);
  ctx.stroke();

  if (cert.foto_url) {
    try {
      const photoImg = await loadImage(cert.foto_url);
      const boxAR = LEFT_W / PHOTO_H;
      const imgAR = photoImg.naturalWidth / photoImg.naturalHeight;
      let dw: number, dh: number;
      if (imgAR > boxAR) {
        dw = LEFT_W - 16;
        dh = dw / imgAR;
      } else {
        dh = PHOTO_H - 16;
        dw = dh * imgAR;
      }
      const dx = CONTENT_X + (LEFT_W - dw) / 2;
      const dy = curY + (PHOTO_H - dh) / 2;
      ctx.save();
      roundRect(ctx, CONTENT_X + 5, curY + 5, LEFT_W - 10, PHOTO_H - 10, 5);
      ctx.clip();
      ctx.drawImage(photoImg, dx, dy, dw, dh);
      ctx.restore();
    } catch (_) {
      drawText(ctx, 'Foto não disponível', CONTENT_X + LEFT_W / 2, curY + PHOTO_H / 2, {
        font: '28px Inter, Arial, sans-serif',
        color: 'rgba(120,53,15,0.35)',
        align: 'center',
      });
    }
  }

  // QR block
  const qrY = curY + PHOTO_H + 16;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  roundRect(ctx, CONTENT_X, qrY, LEFT_W, QR_BLOCK_H, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,64,14,0.2)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, CONTENT_X, qrY, LEFT_W, QR_BLOCK_H, 8);
  ctx.stroke();

  const QR_SIZE = 100;
  try {
    const qrDataUrl = await getQRDataUrl(verifyUrl);
    const qrImg = await loadImage(qrDataUrl);
    const qrX = CONTENT_X + LEFT_W - QR_SIZE - 12;
    const qrImageY = qrY + (QR_BLOCK_H - QR_SIZE) / 2;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX - 4, qrImageY - 4, QR_SIZE + 8, QR_SIZE + 8);
    ctx.drawImage(qrImg, qrX, qrImageY, QR_SIZE, QR_SIZE);

    drawText(ctx, 'Verificação Digital', CONTENT_X + 16, qrY + 38, {
      font: 'bold 24px Inter, Arial, sans-serif',
      color: '#0f172a',
    });
    drawText(ctx, 'Escaneie para autenticar', CONTENT_X + 16, qrY + 66, {
      font: '21px Inter, Arial, sans-serif',
      color: '#475569',
    });
    drawText(ctx, 'no registro oficial Gamborgi.', CONTENT_X + 16, qrY + 90, {
      font: '21px Inter, Arial, sans-serif',
      color: '#475569',
    });
  } catch (_) {}

  // ── RIGHT: Specs
  let rY = curY;

  // Knife name
  const knifeTitle = cert.nome_peca + (cert.edicao ? `  — Ed. #${cert.edicao}` : '');
  drawText(ctx, knifeTitle, RIGHT_X, rY + 42, {
    font: 'bold 40px Georgia, "Times New Roman", serif',
    color: '#451a03',
    maxWidth: RIGHT_W,
  });

  ctx.strokeStyle = 'rgba(146,64,14,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(RIGHT_X, rY + 54);
  ctx.lineTo(RIGHT_X + RIGHT_W, rY + 54);
  ctx.stroke();
  rY += 68;

  // Description
  if (cert.descricao) {
    drawText(ctx, `"${cert.descricao}"`, RIGHT_X, rY + 28, {
      font: 'italic 24px Georgia, serif',
      color: '#334155',
      maxWidth: RIGHT_W,
    });
    rY += 48;
  }

  // Build spec list
  const specs: [string, string][] = [];
  specs.push(['Modelo', cert.modelo || 'Artesanal']);
  specs.push(['Aço / Padrão', cert.tipo_aco_damasco || '—']);
  if (cert.numero_camadas) specs.push(['Camadas', String(cert.numero_camadas)]);

  const totalStr = cert.tamanho_total_pol
    ? `${cert.tamanho_total_pol}" (${cert.comprimento_total_cm} cm)`
    : cert.comprimento_total_cm ? `${cert.comprimento_total_cm} cm` : '—';
  specs.push(['Tamanho Total', totalStr]);

  const lamStr = cert.tamanho_lamina_pol
    ? `${cert.tamanho_lamina_pol}" (${cert.comprimento_lamina_cm} cm)`
    : cert.comprimento_lamina_cm ? `${cert.comprimento_lamina_cm} cm` : '—';
  specs.push(['Tamanho Lâmina', lamStr]);

  if (cert.espessura_mm) specs.push(['Espessura', `${cert.espessura_mm} mm`]);
  if (cert.peso_g) specs.push(['Peso', `${cert.peso_g} g`]);
  if (cert.dureza_hrc) specs.push(['Dureza', `${cert.dureza_hrc} HRC`]);

  specs.push(['Desbaste', cert.desbaste || '—']);
  specs.push(['Têmpera', cert.tempera || cert.tratamento_termico || '—']);
  specs.push(['Construção', cert.tipo_construcao || '—']);
  specs.push(['Acabamento', cert.acabamento || '—']);
  specs.push(['Material do Cabo', cert.material_cabo || '—']);
  specs.push(['Bainha', cert.material_bainha || '—']);

  // 2-column grid
  const colW2 = Math.floor(RIGHT_W / 2) - 10;
  const ROW_H = 46;
  for (let i = 0; i < specs.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = RIGHT_X + col * (colW2 + 20);
    const sy = rY + row * ROW_H + 32;
    specRow(ctx, specs[i][0], specs[i][1], sx, sy, colW2);
  }

  const usedRows = Math.ceil(specs.length / 2);
  rY += usedRows * ROW_H + 20;

  // Observations
  if (cert.observacoes) {
    ctx.fillStyle = 'rgba(254,243,199,0.7)';
    roundRect(ctx, RIGHT_X, rY, RIGHT_W, 72, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(146,64,14,0.15)';
    ctx.lineWidth = 1;
    roundRect(ctx, RIGHT_X, rY, RIGHT_W, 72, 6);
    ctx.stroke();
    drawText(ctx, 'Observações: ', RIGHT_X + 12, rY + 30, {
      font: 'bold 22px Inter, Arial, sans-serif',
      color: '#78350f',
    });
    drawText(ctx, cert.observacoes, RIGHT_X + 12, rY + 56, {
      font: '21px Inter, Arial, sans-serif',
      color: '#334155',
      maxWidth: RIGHT_W - 20,
    });
    rY += 82;
  }

  // Declaration
  const footerTextY = curY + BODY_H - 10;
  drawText(
    ctx,
    'Atesto que a peça descrita acima foi integralmente forjada e usinada de forma artesanal na oficina de Cutelaria Marco Gamborgi,',
    RIGHT_X,
    footerTextY - 32,
    { font: 'italic 20px Georgia, serif', color: '#475569', maxWidth: RIGHT_W }
  );
  drawText(
    ctx,
    'atendendo aos mais rigorosos padrões de qualidade, têmpera e acabamento.',
    RIGHT_X,
    footerTextY - 8,
    { font: 'italic 20px Georgia, serif', color: '#475569', maxWidth: RIGHT_W }
  );

  // ══ FOOTER ════════════════════════════════════════════
  const FY = H - (BM2 + 28) - FOOTER_H + 10;

  ctx.strokeStyle = 'rgba(146,64,14,0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CONTENT_X, FY);
  ctx.lineTo(CONTENT_X + CONTENT_W, FY);
  ctx.stroke();

  // Contact info
  drawText(ctx, 'MARCO GAMBORGI', CONTENT_X, FY + 38, {
    font: 'bold 28px Georgia, "Times New Roman", serif',
    color: '#0f172a',
  });
  drawText(ctx, brand.site_contato || '', CONTENT_X, FY + 66, {
    font: '22px Inter, Arial, sans-serif',
    color: '#78350f',
  });
  drawText(ctx, brand.instagram_contato || '', CONTENT_X, FY + 90, {
    font: '22px Inter, Arial, sans-serif',
    color: '#64748b',
  });

  // Stamp + Signature (right side)
  const sigX = CONTENT_X + CONTENT_W - 340;

  if (brand.carimbo_url) {
    try {
      const stampImg = await loadImage(brand.carimbo_url);
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.drawImage(stampImg, sigX - 120, FY + 10, 100, 100);
      ctx.restore();
    } catch (_) {}
  }

  if (brand.assinatura_url) {
    try {
      const sigImg = await loadImage(brand.assinatura_url);
      ctx.drawImage(sigImg, sigX, FY + 8, 320, 80);
    } catch (_) {}
  }

  // Signature line
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sigX, FY + 96);
  ctx.lineTo(sigX + 320, FY + 96);
  ctx.stroke();
  drawText(ctx, brand.nome_cuteleiro || 'Marco Gamborgi', sigX + 160, FY + 120, {
    font: 'bold 26px Georgia, serif',
    color: '#0f172a',
    align: 'center',
  });
  drawText(ctx, brand.cargo_cuteleiro || 'Mestre Cuteleiro', sigX + 160, FY + 148, {
    font: '22px Inter, Arial, sans-serif',
    color: '#64748b',
    align: 'center',
  });

  return canvas;
}

// ─── Export helpers ────────────────────────────────────────────────────────

export async function downloadCertificateAsPNG(
  cert: Certificate,
  brand: BrandSettings,
  verifyUrl: string
): Promise<void> {
  const canvas = await generateCertificateCanvas(cert, brand, verifyUrl);
  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Certificado_${cert.numero_serie}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
    'image/png'
  );
}

export async function downloadCertificateAsPDF(
  cert: Certificate,
  brand: BrandSettings,
  verifyUrl: string
): Promise<void> {
  const canvas = await generateCertificateCanvas(cert, brand, verifyUrl);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);

  const { default: jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  pdf.addImage(dataUrl, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');

  const filename = `Certificado_${cert.numero_serie.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

  const pdfBlob = pdf.output('blob');
  const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });

  // Mobile share sheet
  if (navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
    try {
      await navigator.share({ files: [pdfFile], title: filename });
      return;
    } catch (e: any) {
      if (e.name === 'AbortError') return;
    }
  }

  pdf.save(filename);
}
