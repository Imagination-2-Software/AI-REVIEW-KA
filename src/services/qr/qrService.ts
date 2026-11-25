import { QRCodeData } from '../../types';

export const qrService = {
  /**
   * Generates the absolute URL for the permanent QR code target (/review)
   */
  getAbsoluteUrl(targetPath = '/review'): string {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://kashianupamhotel.com';
    const cleanPath = targetPath.startsWith('/') ? targetPath : `/${targetPath}`;
    return `${origin}${cleanPath}`;
  },

  /**
   * Generates and triggers download of a high-quality branded printable PNG with frame
   */
  async downloadBrandedQRPNG(
    canvasElement: HTMLCanvasElement,
    qrName = 'Hotel Official QR',
    hotelName = 'Kashi Anupam Hotel'
  ): Promise<void> {
    try {
      const exportCanvas = document.createElement('canvas');
      const ctx = exportCanvas.getContext('2d');
      if (!ctx) throw new Error('Could not create 2D canvas context');

      const padding = 45;
      const qrSize = canvasElement.width;
      const headerHeight = 90;
      const footerHeight = 70;

      exportCanvas.width = qrSize + padding * 2;
      exportCanvas.height = qrSize + headerHeight + footerHeight + padding * 2;

      // Fill background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

      // Draw outer border card
      ctx.strokeStyle = '#142D4E';
      ctx.lineWidth = 4;
      ctx.strokeRect(12, 12, exportCanvas.width - 24, exportCanvas.height - 24);

      // Draw Top Accent Stripe
      ctx.fillStyle = '#142D4E';
      ctx.fillRect(12, 12, exportCanvas.width - 24, 14);

      // Draw Hotel Name Header
      ctx.fillStyle = '#142D4E';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hotelName.toUpperCase(), exportCanvas.width / 2, 58);

      // Draw Subtitle
      ctx.fillStyle = '#64748B';
      ctx.font = '13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Official Guest Experience & Review Portal', exportCanvas.width / 2, 82);

      // Draw QR Canvas
      ctx.drawImage(canvasElement, padding, headerHeight + padding);

      // Draw Footer Call to Action
      ctx.fillStyle = '#2563EB';
      ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SCAN TO SHARE YOUR EXPERIENCE', exportCanvas.width / 2, exportCanvas.height - 46);

      ctx.fillStyle = '#64748B';
      ctx.font = '11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('All Services: Rooms • Dining • Hospitality • Cleanliness', exportCanvas.width / 2, exportCanvas.height - 26);

      // Convert to blob and download
      const dataUrl = exportCanvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `kashi-anupam-hotel-official-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      console.error('Failed to generate branded QR image:', err);
      // Fallback: download the raw canvas directly
      const rawUrl = canvasElement.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = rawUrl;
      a.download = `kashi-anupam-hotel-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  },

  /**
   * Opens a print dialog with a print-ready standee template (for table tents, keycard sleeves, reception)
   */
  printBrandedQR(
    canvasElement: HTMLCanvasElement,
    hotelName = 'Kashi Anupam Hotel',
    address = 'NH-29, Tilmapur, Ashapur Road, Varanasi'
  ): void {
    const dataUrl = canvasElement.toDataURL('image/png');
    const printWindow = window.open('', '_blank', 'width=700,height=850');
    if (!printWindow) {
      alert('Please allow popups to open the print dialog.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8">
          <title>${hotelName} — Official Review QR Code</title>
          <style>
            @page {
              size: auto;
              margin: 10mm;
            }
            body {
              font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              min-height: 95vh;
              margin: 0;
              background: #fff;
              color: #142D4E;
            }
            .standee-card {
              border: 3px solid #142D4E;
              border-radius: 24px;
              padding: 44px 36px;
              text-align: center;
              max-width: 420px;
              box-shadow: 0 4px 24px rgba(20, 45, 78, 0.1);
            }
            .brand-logo-badge {
              width: 56px;
              height: 56px;
              margin: 0 auto 12px auto;
              border-radius: 14px;
              display: flex;
              align-items: center;
              justify-content: center;
            }
            .brand-name {
              font-size: 24px;
              font-weight: 800;
              letter-spacing: 0.5px;
              color: #142D4E;
              margin-bottom: 4px;
            }
            .brand-address {
              font-size: 12px;
              color: #64748B;
              margin-bottom: 24px;
            }
            .qr-container {
              padding: 16px;
              background: #F7F9FC;
              border: 1.5px solid #E5EAF1;
              border-radius: 20px;
              display: inline-block;
              margin-bottom: 24px;
            }
            .qr-container img {
              display: block;
              width: 240px;
              height: 240px;
            }
            .cta-title {
              font-size: 16px;
              font-weight: 800;
              color: #2563EB;
              letter-spacing: 0.5px;
              margin-bottom: 8px;
              text-transform: uppercase;
            }
            .cta-desc {
              font-size: 13px;
              color: #475569;
              line-height: 1.5;
              margin-bottom: 12px;
            }
            .amenities-pill {
              font-size: 11px;
              font-weight: 600;
              color: #142D4E;
              background: #F1F5F9;
              border-radius: 20px;
              padding: 6px 14px;
              display: inline-block;
            }
            @media print {
              body {
                min-height: auto;
              }
              .standee-card {
                box-shadow: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="standee-card">
            <div class="brand-name">${hotelName}</div>
            <div class="brand-address">${address}</div>
            <div class="qr-container">
              <img src="${dataUrl}" alt="${hotelName} QR Code" />
            </div>
            <div class="cta-title">Scan to Share Your Experience</div>
            <div class="cta-desc">Open your phone camera to scan and share your stay experience. Rate our rooms, dining, staff, and hospitality with instant AI assistance.</div>
            <div class="amenities-pill">Rooms • Food • Staff • Cleanliness • Hospitality</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  },

  /**
   * Copies text/URL to clipboard with fallback
   */
  async copyToClipboard(text: string): Promise<boolean> {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fall through to execCommand fallback
    }

    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-9999px';
      textArea.style.top = '0';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      return success;
    } catch {
      return false;
    }
  },
};
