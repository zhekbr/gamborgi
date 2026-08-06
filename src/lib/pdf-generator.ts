import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportCertificateToPdf(elementId: string, filename: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id #${elementId} not found`);
    return false;
  }

  try {
    const images = Array.from(element.querySelectorAll('img'));
    await Promise.all(
      images.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      })
    );

    const canvas = await html2canvas(element, {
      scale: 3,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#fffdfa',
      logging: false,
      onclone: (clonedDoc) => {
        const clonedEl = clonedDoc.getElementById(elementId);
        if (clonedEl) {
          clonedEl.style.transform = 'none';
          clonedEl.style.margin = '0';
          clonedEl.style.position = 'relative';
        }
      }
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    pdf.addImage(imgData, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
    const cleanFilename = `${filename.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

    const pdfBlob = pdf.output('blob');
    const pdfFile = new File([pdfBlob], cleanFilename, { type: 'application/pdf' });

    if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
      try {
        await navigator.share({
          files: [pdfFile],
          title: cleanFilename,
          text: 'Certificado de Autenticidade - Cutelaria Marco Gamborgi'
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




