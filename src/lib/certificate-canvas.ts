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
  ctx.font = '30px Inter, Arial, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y, midX - x);
  // value
  ctx.font = 'bold 30px Inter, Arial, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'right';
  ctx.fillText(value, x + colW, y, colW / 2 + 10);
  // divider line
  ctx.strokeStyle = 'rgba(226,232,240,0.9)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 12);
  ctx.lineTo(x + colW, y + 12);
  ctx.stroke();
  ctx.restore();
}

// ─── Main Generator ────────────────────────────────────────────────────────

export async function generateCertificateCanvas(
  cert: Certificate,
  brand: BrandSettings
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
  drawText(ctx, 'CERTIFICADO DE AUTENTICIDADE', titleRight, curY + 80, {
    font: 'bold 52px Georgia, "Times New Roman", serif',
    color: '#0f172a',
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

  // ── LEFT: Photo (full height)
  const PHOTO_H = BODY_H;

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
      const PADDING = 10;
      const innerW = LEFT_W - PADDING * 2;
      const innerH = PHOTO_H - PADDING * 2;
      const boxAR = innerW / innerH;
      const imgAR = photoImg.naturalWidth / photoImg.naturalHeight;
      let dw: number, dh: number;
      // meet: mostra a faca inteira sem cortes, centralizada no box
      if (imgAR > boxAR) {
        dw = innerW;
        dh = dw / imgAR;
      } else {
        dh = innerH;
        dw = dh * imgAR;
      }
      const dx = CONTENT_X + PADDING + (innerW - dw) / 2;
      const dy = curY + PADDING + (innerH - dh) / 2;
      ctx.save();
      roundRect(ctx, CONTENT_X, curY, LEFT_W, PHOTO_H, 8);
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

  // ── RIGHT: Specs
  let rY = curY;

  // Knife name
  const knifeTitle = cert.nome_peca;
  drawText(ctx, knifeTitle, RIGHT_X, rY + 48, {
    font: 'bold 46px Georgia, "Times New Roman", serif',
    color: '#451a03',
    maxWidth: RIGHT_W,
  });

  ctx.strokeStyle = 'rgba(146,64,14,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(RIGHT_X, rY + 62);
  ctx.lineTo(RIGHT_X + RIGHT_W, rY + 62);
  ctx.stroke();
  rY += 78;

  // Build spec list — mesma ordem do certificado React
  const specs: [string, string][] = [];
  specs.push(['Aço / Padrão', cert.tipo_aco_damasco || '—']);

  const totalStr = cert.comprimento_total_cm
    ? `${cert.comprimento_total_cm} cm`
    : (cert.tamanho_total_pol ? `${cert.tamanho_total_pol}″` : '—');
  specs.push(['Tamanho Total', totalStr]);

  const lamStr = cert.comprimento_lamina_cm
    ? `${cert.comprimento_lamina_cm} cm`
    : (cert.tamanho_lamina_pol ? `${cert.tamanho_lamina_pol}″` : '—');
  specs.push(['Tamanho Lâmina', lamStr]);

  specs.push(['Espessura', cert.espessura_mm ? `${cert.espessura_mm} mm` : '—']);
  specs.push(['Desbaste', cert.desbaste || (cert as any).Desbaste || '—']);
  specs.push(['Têmpera', cert.tempera || cert.tratamento_termico || '—']);
  specs.push(['Construção', cert.tipo_construcao || (cert as any).tipoConstrucao || (cert as any).construcao || (cert as any).Construcao || '—']);
  specs.push(['Acabamento', cert.acabamento || '—']);
  specs.push(['Material do Cabo', cert.material_cabo || '—']);
  specs.push(['Bainha', cert.material_bainha || '—']);

  // 1-column list
  const ROW_H = 50;
  for (let i = 0; i < specs.length; i++) {
    const sy = rY + i * ROW_H + 36;
    specRow(ctx, specs[i][0], specs[i][1], RIGHT_X, sy, RIGHT_W);
  }

  rY += specs.length * ROW_H + 20;

  // Observations
  if (cert.observacoes) {
    ctx.fillStyle = 'rgba(254,243,199,0.7)';
    roundRect(ctx, RIGHT_X, rY, RIGHT_W, 80, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(146,64,14,0.15)';
    ctx.lineWidth = 1;
    roundRect(ctx, RIGHT_X, rY, RIGHT_W, 80, 6);
    ctx.stroke();
    drawText(ctx, 'Observações: ', RIGHT_X + 14, rY + 34, {
      font: 'bold 26px Inter, Arial, sans-serif',
      color: '#78350f',
    });
    drawText(ctx, cert.observacoes, RIGHT_X + 14, rY + 62, {
      font: '25px Inter, Arial, sans-serif',
      color: '#334155',
      maxWidth: RIGHT_W - 24,
    });
    rY += 92;
  }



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
  brand: BrandSettings
): Promise<void> {
  const canvas = await generateCertificateCanvas(cert, brand);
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
  brand: BrandSettings
): Promise<void> {
  const canvas = await generateCertificateCanvas(cert, brand);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.95);

  const { default: jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  pdf.addImage(dataUrl, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');

  const filename = `Certificado_${cert.numero_serie.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

  // Detecção mobile para exportação direta via Share Sheet (WhatsApp, etc.)
  const isMobile = typeof navigator !== 'undefined' && (
    /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && /Mobile|Tablet|Android/i.test(navigator.userAgent)) ||
    (typeof window !== 'undefined' && window.innerWidth <= 800 && navigator.maxTouchPoints > 0)
  );

  if (isMobile && typeof navigator !== 'undefined' && navigator.canShare) {
    const pdfBlob = pdf.output('blob');
    const pdfFile = new File([pdfBlob], filename, { type: 'application/pdf' });
    if (navigator.canShare({ files: [pdfFile] })) {
      try {
        const verifyBase = typeof window !== 'undefined' ? window.location.origin : 'https://gamborgi-tau.vercel.app';
        await navigator.share({
          files: [pdfFile],
          title: `Certificado ${cert.numero_serie} - ${cert.nome_peca}`,
          text: `Certificado de Autenticidade - ${cert.nome_peca} (Série: ${cert.numero_serie})\nCutelaria Marco Gamborgi\nVerificação pública: ${verifyBase}/verificar/${cert.numero_serie}`
        });
        return;
      } catch (e: any) {
        if (e.name === 'AbortError') return;
        // Qualquer outro erro → fallback para download direto
      }
    }
  }

  // Desktop (e fallback mobile): download direto
  pdf.save(filename);
}
