import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';

async function convertImageToBase64(img: HTMLImageElement): Promise<void> {
  if (!img.src || img.src.startsWith('data:')) return;

  try {
    const response = await fetch(img.src, { mode: 'cors' });
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          img.src = reader.result as string;
        }
        resolve();
      };
      reader.onerror = () => resolve();
      reader.readAsDataURL(blob);
    });
  } catch (err) {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width || 300;
      canvas.height = img.naturalHeight || img.height || 300;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        img.src = canvas.toDataURL('image/png');
      }
    } catch (e) {
      console.warn('Could not inline image for PDF export:', img.src, e);
    }
  }
}

export async function exportCertificateToPdf(elementId: string, filename: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id #${elementId} not found`);
    return false;
  }

  try {
    const imgElements = Array.from(element.querySelectorAll('img'));
    await Promise.all(
      imgElements.map(async (img) => {
        if (!img.complete) {
          await new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        }
        await convertImageToBase64(img);
        try {
          if (img.decode) {
            await img.decode();
          }
        } catch (e) {
          // ignore non-critical decode errors
        }
      })
    );

    const dataUrl = await toPng(element, {
      quality: 0.95,
      pixelRatio: 2,
      cacheBust: false,
      backgroundColor: '#fffdfa',
      style: {
        transform: 'none',
        margin: '0'
      }
    });

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    pdf.addImage(dataUrl, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
    const cleanFilename = `${filename.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

    const pdfBlob = pdf.output('blob');
    const pdfFile = new File([pdfBlob], cleanFilename, { type: 'application/pdf' });

    const isMobile = typeof navigator !== 'undefined' && (
      /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
      (navigator.maxTouchPoints > 0 && /Mobile|Tablet|Android/i.test(navigator.userAgent)) ||
      (typeof window !== 'undefined' && window.innerWidth <= 800 && navigator.maxTouchPoints > 0)
    );

    if (isMobile && typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
      try {
        const verifyBase = typeof window !== 'undefined' ? window.location.origin : 'https://gamborgi-tau.vercel.app';
        await navigator.share({
          files: [pdfFile],
          title: cleanFilename,
          text: `Certificado de Autenticidade - Cutelaria Marco Gamborgi\nVerificação pública: ${verifyBase}`
        });
        return true;
      } catch (shareErr: any) {
        if (shareErr.name === 'AbortError') return true;
      }
    }

    const isIOS = typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS) {
      const blobUrl = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.target = '_blank';
      link.download = cleanFilename;
      link.click();
      return true;
    }

    pdf.save(cleanFilename);
    return true;
  } catch (error) {
    console.error('PDF export failed:', error);
    return false;
  }
}





