import confetti from 'canvas-confetti';

export function sanitizeFilename(originalName: string, suffix: string, extension = 'pdf'): string {
  const base = originalName.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');
  const cleanBase = base.substring(0, 40) || 'document';
  return `${cleanBase}_${suffix}.${extension}`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Clean up object URL after a brief delay
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);

  // Trigger subtle celebratory confetti
  try {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.85 },
      colors: ['#D4AF37', '#F3E5AB', '#FFFFFF'],
    });
  } catch {
    // Ignore if blocked or unavailable
  }
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export async function shareFileOrFallback(
  blob: Blob,
  filename: string,
  channel: 'native' | 'whatsapp' | 'gmail'
): Promise<{ sharedDirectly: boolean; notice: string }> {
  const mimeType = blob.type || 'application/pdf';
  const file = new File([blob], filename, { type: mimeType });
  const nav = typeof navigator !== 'undefined' ? (navigator as any) : null;

  const canShareFile =
    Boolean(nav?.share) &&
    (typeof nav?.canShare !== 'function' || nav.canShare({ files: [file] }));

  if (canShareFile && (channel === 'native' || /Android|iPhone|iPad|iPod/i.test(nav?.userAgent || ''))) {
    try {
      await nav.share({
        title: filename,
        text: `Sharing document: ${filename}`,
        files: [file],
      });
      return { sharedDirectly: true, notice: 'Shared via device share sheet.' };
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return { sharedDirectly: false, notice: 'Share cancelled.' };
      }
      // Fall through to link + download fallback if native share failed
    }
  }

  // Desktop / fallback: save the file so the user can attach it immediately, then open WhatsApp / Gmail
  downloadBlob(blob, filename);

  if (channel === 'whatsapp') {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`Sending PDF: ${filename}`)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    return {
      sharedDirectly: false,
      notice: 'PDF downloaded & WhatsApp opened — attach the downloaded file to send.',
    };
  }

  if (channel === 'gmail') {
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
      filename
    )}&body=${encodeURIComponent(`Please find the attached document: ${filename}`)}`;
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    return {
      sharedDirectly: false,
      notice: 'PDF downloaded & Gmail compose opened — attach the downloaded file to send.',
    };
  }

  return {
    sharedDirectly: false,
    notice: 'Native file sharing is unsupported in this browser; PDF downloaded instead.',
  };
}
