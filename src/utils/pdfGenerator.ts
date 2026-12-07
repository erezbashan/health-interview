import { domToJpeg } from 'modern-screenshot';
import { jsPDF } from 'jspdf';

export function buildPdfFilename(fullName: string): string {
  const cleaned = fullName
    .trim()
    .replace(/[^\u0590-\u05FFa-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-');
  return cleaned ? `סיכום-רפואי-${cleaned}.pdf` : 'סיכום-רפואי-אישי.pdf';
}

/**
 * Renders every [data-pdf-page] A4 DOM element using the browser's own Hebrew/BiDi
 * shaping engine into a high-DPI multi-page A4 PDF File.
 */
export async function generateSummaryPdfFile(
  pagesContainer: HTMLElement,
  fullName: string
): Promise<File> {
  if ('fonts' in document) {
    await document.fonts.ready;
  }

  const pageNodes = Array.from(
    pagesContainer.querySelectorAll<HTMLElement>('[data-pdf-page]')
  );

  if (pageNodes.length === 0) {
    throw new Error('NO_PDF_PAGES_FOUND');
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  for (let i = 0; i < pageNodes.length; i += 1) {
    const pageEl = pageNodes[i];
    const dataUrl = await domToJpeg(pageEl, {
      scale: 2,
      quality: 0.94,
      backgroundColor: '#ffffff',
      width: 794,
      height: 1123,
    });

    if (i > 0) {
      pdf.addPage('a4', 'portrait');
    }
    pdf.addImage(dataUrl, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
  }

  const blob = pdf.output('blob');
  const filename = buildPdfFilename(fullName);
  return new File([blob], filename, { type: 'application/pdf' });
}

export function triggerFileDownload(file: File): void {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled';

export async function shareOrDownloadPdf(file: File, fullName: string): Promise<ShareOutcome> {
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };

  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    const shareData: ShareData = {
      files: [file],
      title: fullName.trim() ? `סיכום רפואי אישי - ${fullName.trim()}` : 'סיכום רפואי אישי',
      text: 'מצורף דף הסיכום הרפואי האישי.',
    };
    if (nav.canShare(shareData)) {
      try {
        await nav.share(shareData);
        return 'shared';
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return 'cancelled';
        }
        // Fall through to direct download on unsupported platforms
      }
    }
  }

  triggerFileDownload(file);
  return 'downloaded';
}
