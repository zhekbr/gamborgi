import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export async function exportCertificateToPdf(elementId: string, filename: string): Promise<boolean> {
  const element = document.getElementById(elementId);
  if (!element) {
    console.error(`Element with id #${elementId} not found`);
    return false;
  }

  try {
    const canvas = await html2canvas(element, {
      scale: 3, // High DPI rendering
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#fffdfa',
      logging: false,
      onclone: (clonedDoc) => {
        const clonedElement = clonedDoc.getElementById(elementId);
        if (clonedElement) {
          clonedElement.style.transform = 'none';
          clonedElement.style.margin = '0';

          // Sanitize any computed style color functions that html2canvas cannot parse (lab/oklch)
          const allEls = clonedElement.querySelectorAll('*');
          allEls.forEach((el) => {
            const htmlEl = el as HTMLElement;
            try {
              const style = window.getComputedStyle(htmlEl);
              ['color', 'backgroundColor', 'borderColor'].forEach((prop) => {
                const val = style.getPropertyValue(prop);
                if (val && (val.includes('lab(') || val.includes('oklch('))) {
                  if (prop === 'backgroundColor') htmlEl.style.backgroundColor = '#ffffff';
                  if (prop === 'color') htmlEl.style.color = '#000000';
                  if (prop === 'borderColor') htmlEl.style.borderColor = '#d4af37';
                }
              });
            } catch (e) {
              // Ignore style inspection failures
            }
          });
        }
      }
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.98);
    
    // A4 Landscape dimensions: 297mm x 210mm
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
      compress: true
    });

    pdf.addImage(imgData, 'JPEG', 0, 0, 297, 210, undefined, 'FAST');
    pdf.save(`${filename.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`);
    return true;
  } catch (error) {
    console.error('PDF export failed:', error);
    return false;
  }
}
