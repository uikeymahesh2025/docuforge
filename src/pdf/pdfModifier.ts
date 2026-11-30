import { PDFDocument, rgb, degrees, StandardFonts, PageSizes, PDFName, PDFHexString } from 'pdf-lib';
import JSZip from 'jszip';
import { Document, Paragraph, TextRun, Packer, HeadingLevel, ImageRun } from 'docx';
import {
  WatermarkSettings,
  PageNumberSettings,
  HeaderFooterSettings,
  BatesSettings,
  AnyAnnotation,
  DirectTextEdit,
  ImageReplacement,
} from '../types';
import { loadPdfDocument } from './pdfManager';
import { applyInkSaverToImageData, prepareImageForPdf } from '../utils/imageProcessor';

// Color parser utility (hex to pdf-lib rgb [0..1])
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace('#', '');
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) return { r: 0, g: 0, b: 0 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

// Copy Document Metadata preserving titles, authors, keywords, creators
export function copyDocumentMetadata(sourceDoc: PDFDocument, targetDoc: PDFDocument): void {
  try {
    const title = sourceDoc.getTitle();
    if (title) targetDoc.setTitle(title);
    const author = sourceDoc.getAuthor();
    if (author) targetDoc.setAuthor(author);
    const subject = sourceDoc.getSubject();
    if (subject) targetDoc.setSubject(subject);
    const keywords = sourceDoc.getKeywords();
    if (keywords) targetDoc.setKeywords(Array.isArray(keywords) ? keywords : [keywords]);
    const creator = sourceDoc.getCreator();
    if (creator) targetDoc.setCreator(creator);
    const producer = sourceDoc.getProducer();
    if (producer) targetDoc.setProducer(producer);
  } catch {
    // Non-fatal if metadata parsing encounters custom fields
  }
}

// 1. MERGE PDFS
export async function mergePdfs(pdfFiles: Uint8Array[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  let firstDocMetadataCopied = false;

  for (const pdfBytes of pdfFiles) {
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    if (!firstDocMetadataCopied) {
      copyDocumentMetadata(doc, mergedPdf);
      firstDocMetadataCopied = true;
    }
    const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());
    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  return await mergedPdf.save({ useObjectStreams: true });
}

// 2. SPLIT PDF
export interface SplitResult {
  isZip: boolean;
  data: Uint8Array | Blob;
  filename: string;
}

export async function splitPdf(
  sourceBytes: Uint8Array,
  rangesString: string, // e.g. "1-2, 3, 4-5"
  baseFileName = 'document'
): Promise<SplitResult> {
  const sourceDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const totalPages = sourceDoc.getPageCount();

  // Parse ranges
  const rangeGroups: number[][] = [];
  const parts = rangesString.split(',').map((s) => s.trim()).filter(Boolean);

  if (parts.length === 0) {
    // Default: split every page
    for (let i = 0; i < totalPages; i++) {
      rangeGroups.push([i]);
    }
  } else {
    for (const part of parts) {
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        let start = parseInt(startStr, 10) - 1;
        let end = parseInt(endStr, 10) - 1;
        if (!isNaN(start) && !isNaN(end)) {
          start = Math.max(0, Math.min(start, totalPages - 1));
          end = Math.max(0, Math.min(end, totalPages - 1));
          const group: number[] = [];
          for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
            group.push(i);
          }
          if (group.length > 0) rangeGroups.push(group);
        }
      } else {
        const pageNum = parseInt(part, 10) - 1;
        if (!isNaN(pageNum) && pageNum >= 0 && pageNum < totalPages) {
          rangeGroups.push([pageNum]);
        }
      }
    }
  }

  if (rangeGroups.length === 0) {
    throw new Error('No valid page ranges specified.');
  }

  if (rangeGroups.length === 1) {
    // Single PDF result
    const newDoc = await PDFDocument.create();
    copyDocumentMetadata(sourceDoc, newDoc);
    const copied = await newDoc.copyPages(sourceDoc, rangeGroups[0]);
    copied.forEach((p) => newDoc.addPage(p));
    const bytes = await newDoc.save({ useObjectStreams: true });
    return {
      isZip: false,
      data: bytes,
      filename: `${baseFileName}_split.pdf`,
    };
  }

  // Multiple PDFs -> ZIP
  const zip = new JSZip();
  for (let idx = 0; idx < rangeGroups.length; idx++) {
    const pages = rangeGroups[idx];
    const newDoc = await PDFDocument.create();
    copyDocumentMetadata(sourceDoc, newDoc);
    const copied = await newDoc.copyPages(sourceDoc, pages);
    copied.forEach((p) => newDoc.addPage(p));
    const bytes = await newDoc.save({ useObjectStreams: true });

    const rangeLabel = pages.length === 1 ? `page_${pages[0] + 1}` : `pages_${pages[0] + 1}-${pages[pages.length - 1] + 1}`;
    zip.file(`${baseFileName}_${rangeLabel}.pdf`, bytes);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return {
    isZip: true,
    data: zipBlob,
    filename: `${baseFileName}_split_files.zip`,
  };
}

// 3. ORGANIZE PAGES (reorder, delete, duplicate, rotate)
export interface PageOperation {
  originalIndex: number;
  rotation: number; // 0, 90, 180, 270
}

export async function organizePdfPages(
  sourceBytes: Uint8Array,
  newOrder: PageOperation[]
): Promise<Uint8Array> {
  const sourceDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const newDoc = await PDFDocument.create();
  copyDocumentMetadata(sourceDoc, newDoc);

  for (const item of newOrder) {
    const [copiedPage] = await newDoc.copyPages(sourceDoc, [item.originalIndex]);
    if (item.rotation) {
      copiedPage.setRotation(degrees((copiedPage.getRotation().angle + item.rotation) % 360));
    }
    newDoc.addPage(copiedPage);
  }

  return await newDoc.save({ useObjectStreams: true });
}

// 4. WATERMARK PDF (Default text: "UIKEY AI 8770912734")
export async function applyWatermark(
  sourceBytes: Uint8Array,
  settings: WatermarkSettings
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const color = hexToRgb(settings.fontColor);
  const totalPages = doc.getPageCount();

  let embeddedImage: any = null;
  if (settings.type === 'image' && settings.imageDataUrl) {
    if (settings.imageDataUrl.startsWith('data:image/png')) {
      embeddedImage = await doc.embedPng(settings.imageDataUrl);
    } else {
      embeddedImage = await doc.embedJpg(settings.imageDataUrl);
    }
  }

  for (let i = 0; i < totalPages; i++) {
    // Check page selection
    if (settings.pageSelection === 'custom' && settings.customPages) {
      const allowed = parsePageRange(settings.customPages, totalPages);
      if (!allowed.includes(i)) continue;
    }

    const page = doc.getPage(i);
    const { width, height } = page.getSize();

    if (settings.type === 'text') {
      const text = settings.text || 'UIKEY AI 8770912734';
      const textWidth = font.widthOfTextAtSize(text, settings.fontSize);
      const textHeight = font.heightAtSize(settings.fontSize);

      if (settings.tiled) {
        // 3x3 tiled grid
        const cols = 3;
        const rows = 3;
        for (let c = 0; c < cols; c++) {
          for (let r = 0; r < rows; r++) {
            const x = (width / cols) * (c + 0.5) - textWidth / 2;
            const y = (height / rows) * (r + 0.5) - textHeight / 2;
            page.drawText(text, {
              x,
              y,
              size: settings.fontSize,
              font,
              color: rgb(color.r, color.g, color.b),
              opacity: settings.opacity,
              rotate: degrees(settings.rotation),
            });
          }
        }
      } else {
        // Single placement
        let x = width / 2 - textWidth / 2;
        let y = height / 2 - textHeight / 2;

        if (settings.position === 'top-left') {
          x = 40;
          y = height - 60;
        } else if (settings.position === 'top-right') {
          x = width - textWidth - 40;
          y = height - 60;
        } else if (settings.position === 'bottom-left') {
          x = 40;
          y = 40;
        } else if (settings.position === 'bottom-right') {
          x = width - textWidth - 40;
          y = 40;
        }

        page.drawText(text, {
          x,
          y,
          size: settings.fontSize,
          font,
          color: rgb(color.r, color.g, color.b),
          opacity: settings.opacity,
          rotate: degrees(settings.rotation),
        });
      }
    } else if (embeddedImage) {
      const imgWidth = embeddedImage.width * settings.imageScale;
      const imgHeight = embeddedImage.height * settings.imageScale;
      const x = width / 2 - imgWidth / 2;
      const y = height / 2 - imgHeight / 2;

      page.drawImage(embeddedImage, {
        x,
        y,
        width: imgWidth,
        height: imgHeight,
        opacity: settings.opacity,
        rotate: degrees(settings.rotation),
      });
    }
  }

  return await doc.save({ useObjectStreams: true });
}

// 5. PAGE NUMBERS
export async function applyPageNumbers(
  sourceBytes: Uint8Array,
  settings: PageNumberSettings
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const color = hexToRgb(settings.color);
  const totalPages = doc.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    if (settings.pageRange === 'custom' && settings.customRange) {
      const allowed = parsePageRange(settings.customRange, totalPages);
      if (!allowed.includes(i)) continue;
    }

    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const currentNum = i + settings.startNumber;

    let numText = `${currentNum}`;
    if (settings.format === 'page-of-total') {
      numText = `Page ${currentNum} of ${totalPages + settings.startNumber - 1}`;
    }

    const textWidth = font.widthOfTextAtSize(numText, settings.fontSize);
    const margin = settings.margin || 30;

    let x = width / 2 - textWidth / 2;
    let y = margin;

    // Determine position
    if (settings.position.startsWith('top')) {
      y = height - margin;
    }
    if (settings.position.endsWith('left')) {
      x = margin;
    } else if (settings.position.endsWith('right')) {
      x = width - textWidth - margin;
    }

    page.drawText(numText, {
      x,
      y,
      size: settings.fontSize,
      font,
      color: rgb(color.r, color.g, color.b),
    });
  }

  return await doc.save({ useObjectStreams: true });
}

// 6. HEADER & FOOTER
export async function applyHeaderFooter(
  sourceBytes: Uint8Array,
  settings: HeaderFooterSettings
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const color = hexToRgb(settings.color);
  const totalPages = doc.getPageCount();
  const margin = settings.margin || 30;

  for (let i = 0; i < totalPages; i++) {
    if (settings.pageRange === 'custom' && settings.customRange) {
      const allowed = parsePageRange(settings.customRange, totalPages);
      if (!allowed.includes(i)) continue;
    }

    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const topY = height - margin;
    const botY = margin;

    // Header Left, Center, Right
    if (settings.headerLeft) {
      page.drawText(settings.headerLeft, { x: margin, y: topY, size: settings.fontSize, font, color: rgb(color.r, color.g, color.b) });
    }
    if (settings.headerCenter) {
      const w = font.widthOfTextAtSize(settings.headerCenter, settings.fontSize);
      page.drawText(settings.headerCenter, { x: width / 2 - w / 2, y: topY, size: settings.fontSize, font, color: rgb(color.r, color.g, color.b) });
    }
    if (settings.headerRight) {
      const w = font.widthOfTextAtSize(settings.headerRight, settings.fontSize);
      page.drawText(settings.headerRight, { x: width - w - margin, y: topY, size: settings.fontSize, font, color: rgb(color.r, color.g, color.b) });
    }

    // Footer Left, Center, Right
    if (settings.footerLeft) {
      page.drawText(settings.footerLeft, { x: margin, y: botY, size: settings.fontSize, font, color: rgb(color.r, color.g, color.b) });
    }
    if (settings.footerCenter) {
      const w = font.widthOfTextAtSize(settings.footerCenter, settings.fontSize);
      page.drawText(settings.footerCenter, { x: width / 2 - w / 2, y: botY, size: settings.fontSize, font, color: rgb(color.r, color.g, color.b) });
    }
    if (settings.footerRight) {
      const w = font.widthOfTextAtSize(settings.footerRight, settings.fontSize);
      page.drawText(settings.footerRight, { x: width - w - margin, y: botY, size: settings.fontSize, font, color: rgb(color.r, color.g, color.b) });
    }
  }

  return await doc.save({ useObjectStreams: true });
}

// 7. BATES NUMBERING (e.g. UIKEY-000001)
export async function applyBatesNumbering(
  sourceBytes: Uint8Array,
  settings: BatesSettings
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.CourierBold);
  const color = hexToRgb(settings.color);
  const totalPages = doc.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();
    const num = settings.startNumber + i;
    const padded = String(num).padStart(settings.digits, '0');
    const batesText = `${settings.prefix}${padded}${settings.suffix}`;
    const textWidth = font.widthOfTextAtSize(batesText, settings.fontSize);

    let x = width - textWidth - 36;
    let y = 30;

    if (settings.position === 'top-right') {
      x = width - textWidth - 36;
      y = height - 40;
    } else if (settings.position === 'top-left') {
      x = 36;
      y = height - 40;
    } else if (settings.position === 'bottom-center') {
      x = width / 2 - textWidth / 2;
      y = 30;
    }

    page.drawText(batesText, {
      x,
      y,
      size: settings.fontSize,
      font,
      color: rgb(color.r, color.g, color.b),
    });
  }

  return await doc.save({ useObjectStreams: true });
}

// 8. CROP PDF
export async function cropPdf(
  sourceBytes: Uint8Array,
  cropPercentages: { top: number; right: number; bottom: number; left: number }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const totalPages = doc.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    const page = doc.getPage(i);
    const { width, height } = page.getSize();

    const x = width * (cropPercentages.left / 100);
    const y = height * (cropPercentages.bottom / 100);
    const newWidth = width * (1 - (cropPercentages.left + cropPercentages.right) / 100);
    const newHeight = height * (1 - (cropPercentages.top + cropPercentages.bottom) / 100);

    if (newWidth > 10 && newHeight > 10) {
      page.setCropBox(x, y, newWidth, newHeight);
    }
  }

  return await doc.save({ useObjectStreams: true });
}

// 9. RESIZE PDF (A4, Letter, A3, Legal, etc.)
export async function resizePdf(
  sourceBytes: Uint8Array,
  preset: 'A4' | 'Letter' | 'A3' | 'A5' | 'Legal'
): Promise<Uint8Array> {
  const sourceDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const targetDoc = await PDFDocument.create();

  let targetSize: [number, number] = PageSizes.A4;
  if (preset === 'Letter') targetSize = PageSizes.Letter;
  else if (preset === 'A3') targetSize = PageSizes.A3;
  else if (preset === 'A5') targetSize = PageSizes.A5;
  else if (preset === 'Legal') targetSize = PageSizes.Legal;

  const [tWidth, tHeight] = targetSize;
  const totalPages = sourceDoc.getPageCount();

  for (let i = 0; i < totalPages; i++) {
    const [embedded] = await targetDoc.embedPdf(sourceDoc, [i]);
    const newPage = targetDoc.addPage(targetSize);

    // Scale to fit while maintaining aspect ratio
    const scale = Math.min(tWidth / embedded.width, tHeight / embedded.height);
    const scaledWidth = embedded.width * scale;
    const scaledHeight = embedded.height * scale;
    const x = (tWidth - scaledWidth) / 2;
    const y = (tHeight - scaledHeight) / 2;

    newPage.drawPage(embedded, {
      x,
      y,
      xScale: scale,
      yScale: scale,
    });
  }

  return await targetDoc.save({ useObjectStreams: true });
}

// 10. REAL COMPRESS PDF (Supports preset levels AND exact Target KB/MB Size with quality preservation)
export async function compressPdf(
  sourceBytes: Uint8Array,
  level: 'low' | 'medium' | 'high' | 'custom',
  targetBytes?: number
): Promise<{ compressedBytes: Uint8Array; originalSize: number; compressedSize: number }> {
  const originalSize = sourceBytes.length;

  const renderRasterPdf = async (scale: number, quality: number): Promise<Uint8Array> => {
    const pdfjsDoc = await loadPdfDocument(sourceBytes);
    const newDoc = await PDFDocument.create();

    for (let i = 1; i <= pdfjsDoc.numPages; i++) {
      const page = await pdfjsDoc.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, renderInteractiveForms: true } as any).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const embeddedImg = await newDoc.embedJpg(dataUrl);

        const unscaledViewport = page.getViewport({ scale: 1.0 });
        const newPage = newDoc.addPage([unscaledViewport.width, unscaledViewport.height]);
        newPage.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: unscaledViewport.width,
          height: unscaledViewport.height,
        });
      }
    }

    return await newDoc.save({ useObjectStreams: true });
  };

  // Custom Target Size Mode: Lossless first, then binary-search highest quality that fits <= targetBytes
  if (level === 'custom' && targetBytes && targetBytes > 0) {
    const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
    const losslessBytes = await doc.save({ useObjectStreams: true });
    if (losslessBytes.length <= targetBytes) {
      return {
        compressedBytes: losslessBytes,
        originalSize,
        compressedSize: losslessBytes.length,
      };
    }

    let bestBytes: Uint8Array = losslessBytes;
    const scaleTiers = [1.8, 1.35, 1.0, 0.72];

    for (const scale of scaleTiers) {
      let lo = 0.25;
      let hi = 0.94;
      let tierFits: Uint8Array | null = null;

      for (let iter = 0; iter < 4; iter++) {
        const mid = Number(((lo + hi) / 2).toFixed(2));
        const candidate = await renderRasterPdf(scale, mid);
        if (candidate.length <= targetBytes) {
          tierFits = candidate;
          lo = mid + 0.02;
        } else {
          if (candidate.length < bestBytes.length) {
            bestBytes = candidate;
          }
          hi = mid - 0.02;
        }
      }

      if (tierFits) {
        return {
          compressedBytes: tierFits,
          originalSize,
          compressedSize: tierFits.length,
        };
      }
    }

    return {
      compressedBytes: bestBytes,
      originalSize,
      compressedSize: bestBytes.length,
    };
  }

  // Level 'low': Pure lossless object stream deflating (Keeps 100% of vector text & original image fidelity)
  if (level === 'low') {
    try {
      const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
      const compressedBytes = await doc.save({ useObjectStreams: true });
      return {
        compressedBytes,
        originalSize,
        compressedSize: compressedBytes.length,
      };
    } catch {
      // Fallback
    }
  }

  // Level 'medium': Try backend stream compression or lossless stream deflating
  if (level === 'medium') {
    try {
      const formData = new FormData();
      formData.append('file', new Blob([sourceBytes as unknown as BlobPart], { type: 'application/pdf' }), 'document.pdf');
      let response = await fetch('/api/pdf/compress', {
        method: 'POST',
        body: formData,
      }).catch(() => null);

      if (!response || !response.ok) {
        response = await fetch('http://localhost:4000/api/pdf/compress', {
          method: 'POST',
          body: formData,
        }).catch(() => null);
      }

      if (response && response.ok) {
        const buf = await response.arrayBuffer();
        const compressedBytes = new Uint8Array(buf);
        return {
          compressedBytes,
          originalSize,
          compressedSize: compressedBytes.length,
        };
      }
    } catch {
      // Fallback to client-side
    }

    const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
    const compressedBytes = await doc.save({ useObjectStreams: true });
    return {
      compressedBytes,
      originalSize,
      compressedSize: compressedBytes.length,
    };
  }

  // Level 'high': Compact raster compression with crisp resolution so text remains clearly readable
  try {
    const pdfjsDoc = await loadPdfDocument(sourceBytes);
    const newDoc = await PDFDocument.create();

    const scale = 1.6; // High enough so text remains sharp and readable
    const quality = 0.72;

    for (let i = 1; i <= pdfjsDoc.numPages; i++) {
      const page = await pdfjsDoc.getPage(i);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, renderInteractiveForms: true } as any).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const embeddedImg = await newDoc.embedJpg(dataUrl);

        const unscaledViewport = page.getViewport({ scale: 1.0 });
        const newPage = newDoc.addPage([unscaledViewport.width, unscaledViewport.height]);
        newPage.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: unscaledViewport.width,
          height: unscaledViewport.height,
        });
      }
    }

    const compressedBytes = await newDoc.save({ useObjectStreams: true });
    return {
      compressedBytes,
      originalSize,
      compressedSize: compressedBytes.length,
    };
  } catch {
    const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
    const compressedBytes = await doc.save({ useObjectStreams: true });
    return {
      compressedBytes,
      originalSize,
      compressedSize: compressedBytes.length,
    };
  }
}

// 11. PDF TO WORD (Layout-Aware conversion via backend with multi-endpoint routing & high-fidelity browser fallback)
export async function pdfToWordDocx(sourceBytes: Uint8Array): Promise<Blob> {
  // 1. Try Backend High-Fidelity Layout-Aware Engine (pdf2docx + PyMuPDF Universal Engine)
  try {
    const formData = new FormData();
    const pdfBlob = new Blob(
      [sourceBytes.buffer.slice(sourceBytes.byteOffset, sourceBytes.byteOffset + sourceBytes.byteLength) as ArrayBuffer],
      { type: 'application/pdf' }
    );
    formData.append('file', pdfBlob, 'document.pdf');

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000); // 120s timeout

    const hostName = typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : 'localhost';
    const endpoints = [
      '/api/convert/pdf-to-word',
      `http://${hostName}:4000/api/convert/pdf-to-word`,
      'http://localhost:4000/api/convert/pdf-to-word',
      'http://127.0.0.1:4000/api/convert/pdf-to-word',
    ];

    let resp: Response | null = null;
    for (const url of endpoints) {
      try {
        const candidate = await fetch(url, {
          method: 'POST',
          body: formData,
          signal: controller.signal,
        });
        if (candidate && candidate.ok) {
          resp = candidate;
          break;
        }
      } catch {
        // Try next candidate
      }
    }
    clearTimeout(timeoutId);

    if (resp && resp.ok) {
      const blob = await resp.blob();
      if (blob.size > 200) {
        return blob;
      }
    }
  } catch (backendErr: any) {
    console.warn('Backend conversion unreachable; falling back to high-fidelity browser visual docx engine:', backendErr);
  }

  // 2. Client-side Enhanced DOCX Engine with 100% Visual and Text Preservation
  const pdfjsDoc = await loadPdfDocument(sourceBytes);
  const sections: any[] = [];

  for (let i = 1; i <= pdfjsDoc.numPages; i++) {
    const page = await pdfjsDoc.getPage(i);
    const textContent = await page.getTextContent();
    const items = textContent.items as Array<{
      str: string;
      transform: number[];
      width: number;
      height: number;
      fontName?: string;
    }>;

    const pageParagraphs: Paragraph[] = [];

    // Capture high-resolution visual layout of the page as an ImageRun in Word
    try {
      const viewport = page.getViewport({ scale: 2.083 }); // ~150 DPI
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport, renderInteractiveForms: true } as any).promise;
        const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
        const base64Data = dataUrl.split(',')[1];
        const binaryStr = atob(base64Data);
        const imageBytes = new Uint8Array(binaryStr.length);
        for (let b = 0; b < binaryStr.length; b++) {
          imageBytes[b] = binaryStr.charCodeAt(b);
        }

        // Calculate dimensions in Word (target ~590pt max width, preserving aspect ratio)
        const docxWidth = 590;
        const docxHeight = Math.round((canvas.height / canvas.width) * docxWidth);

        pageParagraphs.push(
          new Paragraph({
            children: [
              new ImageRun({
                type: 'png',
                data: imageBytes,
                transformation: {
                  width: docxWidth,
                  height: docxHeight,
                },
              }),
            ],
            spacing: { before: 100, after: 180 },
          })
        );
      }
    } catch (renderErr) {
      console.warn('Page visual rendering skipped for page', i, renderErr);
    }

    // Editable Text and Structure Section
    pageParagraphs.push(
      new Paragraph({
        text: `--- Editable Content (Page ${i}) ---`,
        heading: HeadingLevel.HEADING_3,
        spacing: { before: 180, after: 100 },
      })
    );

    // Group items into lines based on Y coordinate with tolerance
    const lineMap = new Map<number, Array<{ str: string; x: number; fontSize: number; fontName?: string }>>();
    for (const item of items) {
      if (!item.str || !item.str.trim()) continue;
      const tx = item.transform;
      const x = tx[4];
      const y = Math.round(tx[5] / 4) * 4;
      const fontSize = Math.sqrt(tx[0] * tx[0] + tx[1] * tx[1]) || 11;

      const existing = lineMap.get(y) || [];
      existing.push({ str: item.str, x, fontSize, fontName: item.fontName });
      lineMap.set(y, existing);
    }

    // Sort lines top to bottom
    const sortedY = Array.from(lineMap.keys()).sort((a, b) => b - a);

    for (const y of sortedY) {
      const lineItems = lineMap.get(y) || [];
      // Sort within line left to right
      lineItems.sort((a, b) => a.x - b.x);

      const maxFontSize = Math.max(...lineItems.map((it) => it.fontSize));
      const lineText = lineItems.map((it) => it.str).join(' ').replace(/\s{2,}/g, ' ').trim();

      const isTitle = maxFontSize >= 18;
      const isSubheading = maxFontSize >= 14 && maxFontSize < 18;

      pageParagraphs.push(
        new Paragraph({
          children: [
            new TextRun({
              text: lineText,
              size: Math.round(maxFontSize * 2), // docx sizes are half-points
              bold: isTitle || isSubheading,
            }),
          ],
          heading: isTitle
            ? HeadingLevel.HEADING_1
            : isSubheading
            ? HeadingLevel.HEADING_2
            : undefined,
          spacing: { after: isTitle ? 140 : isSubheading ? 100 : 60 },
        })
      );
    }

    sections.push({
      properties: {},
      children: pageParagraphs,
    });
  }

  const doc = new Document({ sections });
  return await Packer.toBlob(doc);
}

// 12. IMAGE TO PDF (Supports A4, Letter, Legal, ID Card, Custom mm/in, Fit & DPI/Quality presets)
export type PdfImagePageSize = 'A4' | 'Letter' | 'Legal' | 'IDCard' | 'Fit' | 'Custom';

export interface ImagesToPdfOptions {
  customWidthPt?: number;
  customHeightPt?: number;
  qualityPreset?: 'low' | 'medium' | 'high';
}

export async function imagesToPdf(
  imageFiles: { dataUrl: string; width: number; height: number; name: string }[],
  pageSize: PdfImagePageSize = 'A4',
  marginOption: 'none' | 'small' | 'normal' = 'small',
  options?: ImagesToPdfOptions
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  const margin = marginOption === 'none' ? 0 : marginOption === 'small' ? 18 : 36;
  const qualityPreset = options?.qualityPreset ?? 'high';

  for (const imgItem of imageFiles) {
    const processedDataUrl = await prepareImageForPdf(imgItem.dataUrl, qualityPreset);
    let embeddedImg: any;
    if (processedDataUrl.startsWith('data:image/png')) {
      embeddedImg = await pdfDoc.embedPng(processedDataUrl);
    } else {
      embeddedImg = await pdfDoc.embedJpg(processedDataUrl);
    }

    let pageWidth = 595.28;
    let pageHeight = 841.89;

    if (pageSize === 'Letter') {
      pageWidth = 612;
      pageHeight = 792;
    } else if (pageSize === 'Legal') {
      pageWidth = 612;
      pageHeight = 1008;
    } else if (pageSize === 'IDCard') {
      // Standard CR80 ID card (85.6mm x 53.98mm = 242.65pt x 153.01pt), auto-oriented
      if (embeddedImg.height > embeddedImg.width) {
        pageWidth = 153.01;
        pageHeight = 242.65;
      } else {
        pageWidth = 242.65;
        pageHeight = 153.01;
      }
    } else if (pageSize === 'Custom') {
      pageWidth = Math.max(72, options?.customWidthPt || 595.28);
      pageHeight = Math.max(72, options?.customHeightPt || 841.89);
    } else if (pageSize === 'Fit') {
      pageWidth = embeddedImg.width + margin * 2;
      pageHeight = embeddedImg.height + margin * 2;
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);

    const effMargin = pageSize === 'IDCard' ? Math.min(margin, 8) : margin;
    const availableW = Math.max(20, pageWidth - effMargin * 2);
    const availableH = Math.max(20, pageHeight - effMargin * 2);

    // Scale to fit maintaining exact 1:1 aspect ratio
    const scale = Math.min(availableW / embeddedImg.width, availableH / embeddedImg.height);
    const renderW = embeddedImg.width * scale;
    const renderH = embeddedImg.height * scale;
    const x = (pageWidth - renderW) / 2;
    const y = (pageHeight - renderH) / 2;

    page.drawImage(embeddedImg, {
      x,
      y,
      width: renderW,
      height: renderH,
    });
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

// 13. PDF TO IMAGES (Exports each page as JPG or PNG with 300 DPI high-res rendering)
export interface ConvertedPageImage {
  pageNumber: number;
  dataUrl: string;
  blob: Blob;
  filename: string;
  width: number;
  height: number;
}

export interface PdfToImagesResult {
  blob: Blob;
  isZip: boolean;
  singleDataUrl?: string;
  filename: string;
  pages: ConvertedPageImage[];
  totalPages: number;
}

export async function pdfToImagesZip(
  sourceBytes: Uint8Array,
  format: 'jpeg' | 'png' = 'jpeg',
  quality = 0.9,
  baseFileName = 'document',
  dpi: number = 300
): Promise<PdfToImagesResult> {
  const pdfjsDoc = await loadPdfDocument(sourceBytes);
  const totalPages = pdfjsDoc.numPages;
  const cleanBaseName = baseFileName.replace(/\.(pdf|zip|docx|jpe?g|png)$/i, '').trim() || 'document';
  const ext = format === 'jpeg' ? 'jpg' : 'png';

  // Scale: standard PDF is 72 DPI. 300 DPI = scale 4.1667; 150 DPI = scale 2.083
  const scale = Math.max(1.0, dpi / 72);
  const pages: ConvertedPageImage[] = [];

  if (totalPages === 1) {
    const page = await pdfjsDoc.getPage(1);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas context unavailable');

    await page.render({ canvasContext: ctx, viewport, renderInteractiveForms: true } as any).promise;
    const dataUrl = canvas.toDataURL(`image/${format}`, quality);
    const byteString = atob(dataUrl.split(',')[1]);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: `image/${format}` });
    const singleFilename = `${cleanBaseName}_page_1.${ext}`;

    const pageObj: ConvertedPageImage = {
      pageNumber: 1,
      dataUrl,
      blob,
      filename: singleFilename,
      width: canvas.width,
      height: canvas.height,
    };
    pages.push(pageObj);

    return {
      blob,
      isZip: false,
      singleDataUrl: dataUrl,
      filename: singleFilename,
      pages,
      totalPages: 1,
    };
  }

  // Multi-page -> ZIP and collect page images
  const zip = new JSZip();

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdfjsDoc.getPage(i);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    await page.render({ canvasContext: ctx, viewport, renderInteractiveForms: true } as any).promise;
    const dataUrl = canvas.toDataURL(`image/${format}`, quality);
    const base64Data = dataUrl.split(',')[1];
    const pageFilename = `${cleanBaseName}_page_${i}.${ext}`;
    
    zip.file(pageFilename, base64Data, { base64: true });

    const byteString = atob(base64Data);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let j = 0; j < byteString.length; j++) {
      ia[j] = byteString.charCodeAt(j);
    }
    const pageBlob = new Blob([ab], { type: `image/${format}` });

    pages.push({
      pageNumber: i,
      dataUrl,
      blob: pageBlob,
      filename: pageFilename,
      width: canvas.width,
      height: canvas.height,
    });
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  const zipFilename = `${cleanBaseName}_images.zip`;

  return {
    blob: zipBlob,
    isZip: true,
    singleDataUrl: pages[0]?.dataUrl,
    filename: zipFilename,
    pages,
    totalPages,
  };
}

function isWinAnsiSafe(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code > 255) return false;
  }
  return true;
}

async function renderUnicodeTextToPdfImage(
  doc: PDFDocument,
  page: any,
  edit: DirectTextEdit,
  pageH: number
): Promise<void> {
  if (typeof document === 'undefined') return;

  const text = (edit.newText || '').normalize('NFC');
  const fontSize = edit.fontSize || 12;
  const color = edit.color || '#000000';
  const fontFamily =
    edit.fontFamily || "'Noto Sans Devanagari', 'Mangal', 'Nirmala UI', sans-serif";
  const fontWeight = edit.fontWeight === 'bold' ? 'bold ' : '';
  const fontStyle = edit.fontStyle === 'italic' ? 'italic ' : '';
  const fontSpec = `${fontStyle}${fontWeight}${fontSize * 4}px ${fontFamily}`;

  // Ensure Noto Sans Devanagari font is ready before measuring or drawing
  if ((document as any).fonts) {
    try {
      await (document as any).fonts.load(`${fontSize * 4}px "Noto Sans Devanagari"`);
      await (document as any).fonts.ready;
    } catch {
      // ignore
    }
  }

  // 4x scale for crisp 300+ DPI print-quality text
  const scaleFactor = 4;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const rawLines = text.split('\n');
  const lineHeight = fontSize * 1.15;

  ctx.font = fontSpec;
  const wrapWidthPx = edit.scope === 'paragraph' && edit.width > 20 ? edit.width * scaleFactor : Infinity;
  const lines: string[] = [];
  for (const rawLine of rawLines) {
    if (!Number.isFinite(wrapWidthPx) || ctx.measureText(rawLine).width <= wrapWidthPx) {
      lines.push(rawLine);
      continue;
    }
    const words = rawLine.split(/(\s+)/);
    let current = '';
    for (const part of words) {
      const candidate = current + part;
      if (current && ctx.measureText(candidate).width > wrapWidthPx) {
        lines.push(current.trimEnd());
        current = part.trimStart();
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }

  let maxLineWidth = 0;
  for (const line of lines) {
    const w = ctx.measureText(line).width;
    if (w > maxLineWidth) maxLineWidth = w;
  }

  const textWidth = Math.max(maxLineWidth / scaleFactor, edit.width || 20);
  const textHeight = Math.max(lines.length * lineHeight, edit.height || fontSize);

  const padX = 4 * scaleFactor;
  const padY = 4 * scaleFactor;

  canvas.width = Math.ceil(textWidth * scaleFactor) + padX * 2;
  canvas.height = Math.ceil(textHeight * scaleFactor) + padY * 2;

  ctx.font = fontSpec;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], padX, padY + i * lineHeight * scaleFactor);
  }

  const pngDataUrl = canvas.toDataURL('image/png');
  const pngImage = await doc.embedPng(pngDataUrl);

  const pdfImgWidth = canvas.width / scaleFactor;
  const pdfImgHeight = canvas.height / scaleFactor;
  const imgY = pageH - edit.y - pdfImgHeight + (padY / scaleFactor);

  page.drawImage(pngImage, {
    x: edit.x - (padX / scaleFactor),
    y: imgY,
    width: pdfImgWidth,
    height: pdfImgHeight,
  });
}

async function renderUnicodeAnnotationToPdfImage(
  doc: PDFDocument,
  page: any,
  textAnn: any,
  pageH: number
): Promise<void> {
  if (typeof document === 'undefined') return;

  const text = (textAnn.text || '').normalize('NFC');
  const fontSize = textAnn.fontSize || 16;
  const color = textAnn.color || '#000000';
  const fontFamily =
    textAnn.fontFamily || "'Noto Sans Devanagari', 'Mangal', 'Nirmala UI', sans-serif";

  if ((document as any).fonts) {
    try {
      await (document as any).fonts.load(`${fontSize * 4}px "Noto Sans Devanagari"`);
      await (document as any).fonts.ready;
    } catch {
      // ignore
    }
  }

  const scaleFactor = 4;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const lines = text.split('\n');
  const lineHeight = fontSize * 1.25;

  ctx.font = `${textAnn.fontWeight === 'bold' ? 'bold ' : ''}${fontSize * scaleFactor}px ${fontFamily}`;
  let maxLineWidth = 0;
  for (const line of lines) {
    const w = ctx.measureText(line).width;
    if (w > maxLineWidth) maxLineWidth = w;
  }

  const textWidth = Math.max(maxLineWidth / scaleFactor, 20);
  const textHeight = Math.max(lines.length * lineHeight, fontSize);

  const padX = 4 * scaleFactor;
  const padY = 4 * scaleFactor;

  canvas.width = Math.ceil(textWidth * scaleFactor) + padX * 2;
  canvas.height = Math.ceil(textHeight * scaleFactor) + padY * 2;

  ctx.font = `${textAnn.fontWeight === 'bold' ? 'bold ' : ''}${fontSize * scaleFactor}px ${fontFamily}`;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], padX, padY + i * lineHeight * scaleFactor);
  }

  const pngDataUrl = canvas.toDataURL('image/png');
  const pngImage = await doc.embedPng(pngDataUrl);

  const pdfImgWidth = canvas.width / scaleFactor;
  const pdfImgHeight = canvas.height / scaleFactor;
  const imgY = pageH - textAnn.y - pdfImgHeight + (padY / scaleFactor);

  page.drawImage(pngImage, {
    x: textAnn.x - (padX / scaleFactor),
    y: imgY,
    width: pdfImgWidth,
    height: pdfImgHeight,
    opacity: textAnn.opacity ?? 1,
  });
}

export interface BakeAnnotationsOptions {
  pageRange?: string;
  flattenAnnotations?: boolean;
}

// 14. BAKE EDITOR ANNOTATIONS ONTO PDF (Including Direct Text Edits & Image Replacements)
export async function bakeAnnotationsOnPdf(
  sourceBytes: Uint8Array,
  annotations: AnyAnnotation[],
  directTextEdits: DirectTextEdit[] = [],
  imageReplacements: ImageReplacement[] = [],
  editorRotation = 0,
  options?: BakeAnnotationsOptions
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const helveticaFont = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const helveticaItalic = await doc.embedFont(StandardFonts.HelveticaOblique);
  const helveticaBoldItalic = await doc.embedFont(StandardFonts.HelveticaBoldOblique);
  const timesFont = await doc.embedFont(StandardFonts.TimesRoman);
  const timesBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const timesItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const timesBoldItalic = await doc.embedFont(StandardFonts.TimesRomanBoldItalic);
  const courierFont = await doc.embedFont(StandardFonts.Courier);
  const courierBold = await doc.embedFont(StandardFonts.CourierBold);
  const courierItalic = await doc.embedFont(StandardFonts.CourierOblique);
  const courierBoldItalic = await doc.embedFont(StandardFonts.CourierBoldOblique);

  const pickStandardFont = (family?: string, weight?: string, style?: string) => {
    const fam = (family || '').toLowerCase();
    const isBold = weight === 'bold';
    const isItalic = style === 'italic';
    if (fam.includes('times') || fam.includes('serif') || fam.includes('georgia')) {
      if (isBold && isItalic) return timesBoldItalic;
      if (isBold) return timesBold;
      if (isItalic) return timesItalic;
      return timesFont;
    }
    if (fam.includes('courier') || fam.includes('mono')) {
      if (isBold && isItalic) return courierBoldItalic;
      if (isBold) return courierBold;
      if (isItalic) return courierItalic;
      return courierFont;
    }
    if (isBold && isItalic) return helveticaBoldItalic;
    if (isBold) return helveticaBold;
    if (isItalic) return helveticaItalic;
    return helveticaFont;
  };
  const totalPages = doc.getPageCount();

  // 1. Process Direct Text Edits and Image Replacements per page
  const directTextMap = new Map<number, DirectTextEdit[]>();
  for (const edit of directTextEdits) {
    const list = directTextMap.get(edit.pageNumber) || [];
    list.push(edit);
    directTextMap.set(edit.pageNumber, list);
  }

  const imageRepMap = new Map<number, ImageReplacement[]>();
  for (const rep of imageReplacements) {
    const list = imageRepMap.get(rep.pageNumber) || [];
    list.push(rep);
    imageRepMap.set(rep.pageNumber, list);
  }

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const pageNum = pageIdx + 1;
    const page = doc.getPage(pageIdx);
    const { height: pageH } = page.getSize();

    // A. Apply Image Replacements
    const pageReps = imageRepMap.get(pageNum) || [];
    for (const rep of pageReps) {
      if (!rep.dataUrl) continue;
      const repY = pageH - rep.y - rep.height;
      page.drawRectangle({
        x: rep.x,
        y: repY,
        width: rep.width,
        height: rep.height,
        color: rgb(1, 1, 1),
        opacity: 1,
      });

      try {
        let embedded: any;
        if (rep.dataUrl.startsWith('data:image/png')) {
          embedded = await doc.embedPng(rep.dataUrl);
        } else {
          embedded = await doc.embedJpg(rep.dataUrl);
        }
        page.drawImage(embedded, {
          x: rep.x,
          y: repY,
          width: rep.width,
          height: rep.height,
        });
      } catch (err) {
        console.warn('Failed embedding replacement image:', err);
      }
    }

    // B. Apply Direct Text Edits
    const pageEdits = directTextMap.get(pageNum) || [];
    for (const edit of pageEdits) {
      // Calibrate mask: proportional padding so adjacent lines are not overlapped
      const maskY = pageH - edit.y - edit.height - 1;
      const longestLineLen = (edit.newText || '')
        .split('\n')
        .reduce((max, l) => Math.max(max, l.length), 0);
      const approxW =
        edit.scope === 'paragraph'
          ? edit.width + 2
          : Math.max(edit.width + 2, longestLineLen * (edit.fontSize || 12) * 0.56 + 4);
      const maskW = Math.max(approxW, 8);
      const maskH = edit.height + 2;

      if (edit.backgroundColor !== 'transparent') {
        let drewPatch = false;
        if (edit.backgroundPatchDataUrl) {
          try {
            const patchImg = await doc.embedPng(edit.backgroundPatchDataUrl);
            page.drawImage(patchImg, {
              x: edit.x - 1,
              y: maskY,
              width: maskW,
              height: maskH,
            });
            drewPatch = true;
          } catch (patchErr) {
            console.warn('Failed embedding seamless background patch, falling back to color:', patchErr);
          }
        }

        if (!drewPatch) {
          const bgRgb = hexToRgb(edit.backgroundColor || '#ffffff');
          page.drawRectangle({
            x: edit.x - 1,
            y: maskY,
            width: maskW,
            height: maskH,
            color: rgb(bgRgb.r, bgRgb.g, bgRgb.b),
            opacity: 1,
          });
        }
      }

      // Draw replacement text if present
      if (edit.newText && edit.newText.trim()) {
        const textRgb = hexToRgb(edit.color || '#000000');
        const fontSize = edit.fontSize || 12;
        const textY = pageH - edit.y - fontSize * 0.92;

        if (!isWinAnsiSafe(edit.newText)) {
          // Devanagari / Unicode characters require HTML5 canvas rasterization fallback
          try {
            await renderUnicodeTextToPdfImage(doc, page, edit, pageH);
          } catch (rErr) {
            console.warn('Failed rendering Unicode text via canvas fallback:', rErr);
          }
        } else {
          try {
            const chosenFont = pickStandardFont(edit.fontFamily, edit.fontWeight, edit.fontStyle);
            const rawLines = edit.newText.split('\n');
            const lines: string[] = [];
            if (edit.scope === 'paragraph' && edit.width > 20) {
              for (const rawLine of rawLines) {
                if (chosenFont.widthOfTextAtSize(rawLine, fontSize) <= edit.width) {
                  lines.push(rawLine);
                  continue;
                }
                const parts = rawLine.split(/(\s+)/);
                let cur = '';
                for (const p of parts) {
                  const cand = cur + p;
                  if (cur && chosenFont.widthOfTextAtSize(cand, fontSize) > edit.width) {
                    lines.push(cur.trimEnd());
                    cur = p.trimStart();
                  } else {
                    cur = cand;
                  }
                }
                if (cur) lines.push(cur);
              }
            } else {
              lines.push(...rawLines);
            }
            const lineHeight = fontSize * 1.15;
            for (let i = 0; i < lines.length; i++) {
              page.drawText(lines[i], {
                x: edit.x,
                y: textY - i * lineHeight,
                size: fontSize,
                font: chosenFont,
                color: rgb(textRgb.r, textRgb.g, textRgb.b),
              });
            }
          } catch (tErr) {
            // Fallback if font encoding throws unexpected error
            try {
              await renderUnicodeTextToPdfImage(doc, page, edit, pageH);
            } catch (rErr) {
              console.warn('Failed rendering Unicode text fallback after drawText error:', rErr);
            }
          }
        }
      }
    }
  }

  // 2. Process Annotations (Shapes, drawings, stamps, overlays)
  const pagesMap = new Map<number, AnyAnnotation[]>();
  for (const ann of annotations) {
    const list = pagesMap.get(ann.pageNumber) || [];
    list.push(ann);
    pagesMap.set(ann.pageNumber, list);
  }

  for (const [pageNum, pageAnns] of pagesMap.entries()) {
    if (pageNum > doc.getPageCount() || pageNum < 1) continue;
    const page = doc.getPage(pageNum - 1);
    const { height: pageH } = page.getSize();

    for (const ann of pageAnns) {
      const c = hexToRgb(ann.color || '#000000');

      if (ann.type === 'text') {
        const textAnn = ann as any;
        const font = textAnn.fontWeight === 'bold' ? helveticaBold : helveticaFont;
        // Convert screen Y (top-down) to PDF Y (bottom-up)
        const pdfY = pageH - ann.y - (textAnn.fontSize || 16);

        // Optional background color box
        if (textAnn.backgroundColor && textAnn.backgroundColor !== 'transparent') {
          const bgRgb = hexToRgb(textAnn.backgroundColor);
          const textWidth = font.widthOfTextAtSize(textAnn.text, textAnn.fontSize || 16);
          page.drawRectangle({
            x: ann.x - 2,
            y: pdfY - 2,
            width: textWidth + 4,
            height: (textAnn.fontSize || 16) + 4,
            color: rgb(bgRgb.r, bgRgb.g, bgRgb.b),
            opacity: ann.opacity,
          });
        }

        if (!isWinAnsiSafe(textAnn.text || '')) {
          try {
            await renderUnicodeAnnotationToPdfImage(doc, page, textAnn, pageH);
          } catch (rErr) {
            console.warn('Failed rendering Unicode text annotation via canvas fallback:', rErr);
          }
        } else {
          page.drawText(textAnn.text || '', {
            x: ann.x,
            y: pdfY,
            size: textAnn.fontSize || 16,
            font,
            color: rgb(c.r, c.g, c.b),
            opacity: ann.opacity,
          });
        }
      } else if (ann.type === 'rect') {
        const shape = ann as any;
        const borderRgb = hexToRgb(shape.strokeColor || shape.color || '#D4AF37');
        const pdfY = pageH - ann.y - ann.height;

        page.drawRectangle({
          x: ann.x,
          y: pdfY,
          width: ann.width,
          height: ann.height,
          borderColor: rgb(borderRgb.r, borderRgb.g, borderRgb.b),
          borderWidth: shape.strokeWidth || 2,
          opacity: ann.opacity,
          ...(shape.fillColor && shape.fillColor !== 'transparent'
            ? { color: rgb(hexToRgb(shape.fillColor).r, hexToRgb(shape.fillColor).g, hexToRgb(shape.fillColor).b) }
            : {}),
        });
      } else if (ann.type === 'circle') {
        const shape = ann as any;
        const borderRgb = hexToRgb(shape.strokeColor || shape.color || '#D4AF37');
        const radius = Math.min(ann.width, ann.height) / 2;
        const pdfY = pageH - ann.y - radius;

        page.drawCircle({
          x: ann.x + radius,
          y: pdfY,
          size: radius,
          borderColor: rgb(borderRgb.r, borderRgb.g, borderRgb.b),
          borderWidth: shape.strokeWidth || 2,
          opacity: ann.opacity,
        });
      } else if (ann.type === 'line' || ann.type === 'arrow') {
        const shape = ann as any;
        const borderRgb = hexToRgb(shape.strokeColor || shape.color || '#D4AF37');
        page.drawLine({
          start: { x: ann.x, y: pageH - ann.y },
          end: { x: ann.x + ann.width, y: pageH - (ann.y + ann.height) },
          thickness: shape.strokeWidth || 2,
          color: rgb(borderRgb.r, borderRgb.g, borderRgb.b),
          opacity: ann.opacity,
        });
      } else if (ann.type === 'draw' || ann.type === 'highlight') {
        const drawAnn = ann as any;
        if (drawAnn.points && drawAnn.points.length > 1) {
          const isHighlighter = ann.type === 'highlight';
          const strokeColor = hexToRgb(ann.color || (ann as any).strokeColor || (isHighlighter ? '#FFFF00' : '#D4AF37'));

          for (let p = 0; p < drawAnn.points.length - 1; p++) {
            const p1 = drawAnn.points[p];
            const p2 = drawAnn.points[p + 1];
            page.drawLine({
              start: { x: p1.x, y: pageH - p1.y },
              end: { x: p2.x, y: pageH - p2.y },
              thickness: drawAnn.strokeWidth || (isHighlighter ? 12 : 3),
              color: rgb(strokeColor.r, strokeColor.g, strokeColor.b),
              opacity: isHighlighter ? 0.35 : ann.opacity,
            });
          }
        }
      } else if (ann.type === 'image' || ann.type === 'signature') {
        const imgAnn = ann as any;
        if (imgAnn.dataUrl) {
          let embedded: any;
          if (imgAnn.dataUrl.startsWith('data:image/png')) {
            embedded = await doc.embedPng(imgAnn.dataUrl);
          } else {
            embedded = await doc.embedJpg(imgAnn.dataUrl);
          }

          const pdfY = pageH - ann.y - ann.height;
          page.drawImage(embedded, {
            x: ann.x,
            y: pdfY,
            width: ann.width,
            height: ann.height,
            opacity: ann.opacity,
          });
        }
      }
    }
  }

  if (editorRotation) {
    for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
      const page = doc.getPage(pageIdx);
      page.setRotation(degrees((page.getRotation().angle + editorRotation) % 360));
    }
  }

  // Handle selective page range export if specified
  if (options?.pageRange && options.pageRange.trim().toLowerCase() !== 'all') {
    const parts = options.pageRange.split(',').map((s) => s.trim()).filter(Boolean);
    const selectedIndices: number[] = [];
    for (const part of parts) {
      if (part.includes('-')) {
        const [startStr, endStr] = part.split('-');
        let start = parseInt(startStr, 10) - 1;
        let end = parseInt(endStr, 10) - 1;
        if (!isNaN(start) && !isNaN(end)) {
          start = Math.max(0, Math.min(start, totalPages - 1));
          end = Math.max(0, Math.min(end, totalPages - 1));
          for (let i = Math.min(start, end); i <= Math.max(start, end); i++) {
            if (!selectedIndices.includes(i)) selectedIndices.push(i);
          }
        }
      } else {
        const pNum = parseInt(part, 10) - 1;
        if (!isNaN(pNum) && pNum >= 0 && pNum < totalPages) {
          if (!selectedIndices.includes(pNum)) selectedIndices.push(pNum);
        }
      }
    }

    if (selectedIndices.length > 0) {
      const exportDoc = await PDFDocument.create();
      copyDocumentMetadata(doc, exportDoc);
      const copied = await exportDoc.copyPages(doc, selectedIndices);
      copied.forEach((p) => exportDoc.addPage(p));
      return await exportDoc.save({ useObjectStreams: true });
    }
  }

  return await doc.save({ useObjectStreams: true });
}

// 15. REDACT PDF (Bakes opaque cover boxes directly into page)
export async function redactPdf(
  sourceBytes: Uint8Array,
  redactions: { pageNumber: number; x: number; y: number; width: number; height: number; color: 'black' | 'white' }[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });

  for (const r of redactions) {
    if (r.pageNumber > doc.getPageCount() || r.pageNumber < 1) continue;
    const page = doc.getPage(r.pageNumber - 1);
    const { height } = page.getSize();
    const pdfY = height - r.y - r.height;
    const boxColor = r.color === 'white' ? rgb(1, 1, 1) : rgb(0, 0, 0);

    page.drawRectangle({
      x: r.x,
      y: pdfY,
      width: r.width,
      height: r.height,
      color: boxColor,
      opacity: 1,
    });
  }

  return await doc.save({ useObjectStreams: true });
}

// 16. PDF METADATA
export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string[];
  creator?: string;
  producer?: string;
}

export async function readPdfMetadata(sourceBytes: Uint8Array): Promise<PdfMetadata> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  return {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: doc.getKeywords() ? doc.getKeywords()!.split(',') : [],
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || '',
  };
}

export async function updatePdfMetadata(
  sourceBytes: Uint8Array,
  meta: PdfMetadata
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  if (meta.title !== undefined) doc.setTitle(meta.title);
  if (meta.author !== undefined) doc.setAuthor(meta.author);
  if (meta.subject !== undefined) doc.setSubject(meta.subject);
  if (meta.keywords !== undefined) doc.setKeywords(meta.keywords);
  if (meta.creator !== undefined) doc.setCreator(meta.creator);
  if (meta.producer !== undefined) doc.setProducer(meta.producer);
  return await doc.save({ useObjectStreams: true });
}

// Helper: parse page range strings like "1-3, 5, 8-10" into 0-indexed page numbers
function parsePageRange(rangeStr: string, totalPages: number): number[] {
  const pages = new Set<number>();
  const parts = rangeStr.split(',').map((s) => s.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = parseInt(startStr, 10) - 1;
      const end = parseInt(endStr, 10) - 1;
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = Math.max(0, start); i <= Math.min(totalPages - 1, end); i++) {
          pages.add(i);
        }
      }
    } else {
      const p = parseInt(part, 10) - 1;
      if (!isNaN(p) && p >= 0 && p < totalPages) {
        pages.add(p);
      }
    }
  }

  return Array.from(pages);
}

// 17. DEEP PDF REPAIR ENGINE
export interface RepairDiagnostic {
  headerFixed: boolean;
  eofFixed: boolean;
  xrefRebuilt: boolean;
  pagesRecovered: number;
  engineUsed: 'structural-rebuild' | 'deep-raster-reconstruction';
  originalSize: number;
  repairedSize: number;
  log: string[];
}

export interface RepairResult {
  pdfBytes: Uint8Array;
  diagnostic: RepairDiagnostic;
}

export async function repairPdf(sourceBytes: Uint8Array): Promise<RepairResult> {
  const log: string[] = [];
  let headerFixed = false;
  let eofFixed = false;
  let xrefRebuilt = true;
  let cleanBytes = new Uint8Array(sourceBytes);

  log.push(`Starting deep diagnostic on input buffer (${(sourceBytes.length / 1024).toFixed(1)} KB)...`);

  // Step 1: Magic Byte Alignment & Leading Junk Stripping
  // Find '%PDF-' (0x25, 0x50, 0x44, 0x46, 0x2D)
  let magicIndex = -1;
  for (let i = 0; i < Math.min(cleanBytes.length - 5, 4096); i++) {
    if (
      cleanBytes[i] === 0x25 &&
      cleanBytes[i + 1] === 0x50 &&
      cleanBytes[i + 2] === 0x44 &&
      cleanBytes[i + 3] === 0x46 &&
      cleanBytes[i + 4] === 0x2d
    ) {
      magicIndex = i;
      break;
    }
  }

  if (magicIndex > 0) {
    cleanBytes = cleanBytes.subarray(magicIndex);
    headerFixed = true;
    log.push(`Stripped ${magicIndex} bytes of junk/wrapper prepended before valid %PDF- header.`);
  } else if (magicIndex === -1) {
    // If not found, inject valid %PDF-1.7 header
    const headerStr = '%PDF-1.7\n%âãÏÓ\n';
    const headerBuf = new TextEncoder().encode(headerStr);
    const merged = new Uint8Array(headerBuf.length + cleanBytes.length);
    merged.set(headerBuf, 0);
    merged.set(cleanBytes, headerBuf.length);
    cleanBytes = merged;
    headerFixed = true;
    log.push(`Missing PDF magic signature. Injected compliant %PDF-1.7 file header.`);
  } else {
    log.push(`%PDF header confirmed at offset 0 (Valid signature).`);
  }

  // Step 2: EOF & Trailer Validation
  // Look for '%%EOF' in last 2048 bytes
  const tailWindow = Math.min(cleanBytes.length, 2048);
  const tailBytes = cleanBytes.subarray(cleanBytes.length - tailWindow);
  let eofFound = false;
  for (let i = 0; i <= tailBytes.length - 5; i++) {
    if (
      tailBytes[i] === 0x25 &&
      tailBytes[i + 1] === 0x25 &&
      tailBytes[i + 2] === 0x45 &&
      tailBytes[i + 3] === 0x4f &&
      tailBytes[i + 4] === 0x46
    ) {
      eofFound = true;
      break;
    }
  }

  if (!eofFound) {
    const eofBytes = new TextEncoder().encode('\n%%EOF\n');
    const merged = new Uint8Array(cleanBytes.length + eofBytes.length);
    merged.set(cleanBytes, 0);
    merged.set(eofBytes, cleanBytes.length);
    cleanBytes = merged;
    eofFixed = true;
    log.push(`Truncated file detected: Appended standard %%EOF delimiter.`);
  } else {
    log.push(`EOF marker verified in trailer.`);
  }

  // Step 3: Level 1 - Structural PDF-Lib Rebuild
  try {
    log.push(`Attempting Level 1: Structural object tree & XRef table rebuilding...`);
    const sourceDoc = await PDFDocument.load(cleanBytes, { ignoreEncryption: true });
    const totalPages = sourceDoc.getPageCount();

    if (totalPages > 0) {
      const repairedDoc = await PDFDocument.create();
      copyDocumentMetadata(sourceDoc, repairedDoc);

      const pageIndices = sourceDoc.getPageIndices();
      const copiedPages = await repairedDoc.copyPages(sourceDoc, pageIndices);
      copiedPages.forEach((p) => repairedDoc.addPage(p));

      const repairedBytes = await repairedDoc.save({ useObjectStreams: false });
      log.push(`Successfully rebuilt XRef table and page tree (${copiedPages.length} pages recovered).`);

      return {
        pdfBytes: repairedBytes,
        diagnostic: {
          headerFixed,
          eofFixed,
          xrefRebuilt,
          pagesRecovered: copiedPages.length,
          engineUsed: 'structural-rebuild',
          originalSize: sourceBytes.length,
          repairedSize: repairedBytes.length,
          log,
        },
      };
    }
  } catch (err: any) {
    log.push(`Level 1 structural load encountered error: ${err?.message || err}.`);
  }

  // Step 4: Level 2 - Deep Fault-Tolerant Raster Reconstruction via PDF.js
  log.push(`Switching to Level 2: Fault-tolerant stream recovery via PDF.js renderer...`);
  try {
    const pdfDocProxy = await loadPdfDocument(cleanBytes);
    const numPages = pdfDocProxy.numPages;
    log.push(`PDF.js recovered document proxy with ${numPages} recoverable pages.`);

    const repairedDoc = await PDFDocument.create();

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      log.push(`Recovering page ${pageNum} of ${numPages}...`);
      const page = await pdfDocProxy.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 }); // 2x scale for sharp 200-300 DPI text & graphics

      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({
          canvasContext: ctx,
          viewport,
        }).promise;

        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        const imgBytes = await fetch(dataUrl).then((r) => r.arrayBuffer());
        const embeddedImg = await repairedDoc.embedJpg(imgBytes);

        // A4 or original dimensions in points
        const origViewport = page.getViewport({ scale: 1.0 });
        const newPage = repairedDoc.addPage([origViewport.width, origViewport.height]);

        newPage.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: origViewport.width,
          height: origViewport.height,
        });
      }
    }

    const repairedBytes = await repairedDoc.save({ useObjectStreams: false });
    log.push(`Level 2 deep recovery complete: ${numPages} pages synthesized into pristine PDF.`);

    return {
      pdfBytes: repairedBytes,
      diagnostic: {
        headerFixed,
        eofFixed,
        xrefRebuilt: true,
        pagesRecovered: numPages,
        engineUsed: 'deep-raster-reconstruction',
        originalSize: sourceBytes.length,
        repairedSize: repairedBytes.length,
        log,
      },
    };
  } catch (deepErr: any) {
    log.push(`Level 2 recovery failed: ${deepErr?.message || deepErr}`);
    throw new Error(
      `Unable to repair this file. It may be heavily overwritten or not a valid PDF. Diagnostics: ${log.join(
        ' -> '
      )}`
    );
  }
}

// 18. STAMP, SEAL & QR CODE PDF INSERTER ENGINE
export interface StampQrOverlayItem {
  id: string;
  pageNumber: number;
  x: number; // PDF points from left
  y: number; // PDF points from top (converted inside function)
  width: number;
  height: number;
  dataUrl: string;
  opacity?: number;
}

export async function bakeCustomStampOrQrOnPdf(
  sourceBytes: Uint8Array,
  overlays: StampQrOverlayItem[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const totalPages = doc.getPageCount();

  const overlaysByPage = new Map<number, StampQrOverlayItem[]>();
  for (const item of overlays) {
    const list = overlaysByPage.get(item.pageNumber) || [];
    list.push(item);
    overlaysByPage.set(item.pageNumber, list);
  }

  for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
    const pageNum = pageIdx + 1;
    const page = doc.getPage(pageIdx);
    const { height: pageH } = page.getSize();

    const items = overlaysByPage.get(pageNum) || [];
    for (const item of items) {
      if (!item.dataUrl) continue;
      try {
        let embedded: any;
        if (item.dataUrl.startsWith('data:image/png')) {
          embedded = await doc.embedPng(item.dataUrl);
        } else {
          embedded = await doc.embedJpg(item.dataUrl);
        }

        // Convert top-down screen Y to bottom-up PDF Y
        const pdfY = pageH - item.y - item.height;

        page.drawImage(embedded, {
          x: item.x,
          y: pdfY,
          width: item.width,
          height: item.height,
          opacity: item.opacity ?? 1,
        });
      } catch (err) {
        console.warn('Failed embedding stamp/QR overlay:', err);
      }
    }
  }

  return await doc.save({ useObjectStreams: true });
}

// 19. BOOKLET & N-UP IMPOSITION FORMATTER (2-UP & 4-UP)
export interface BookletFormatOptions {
  mode: '2-up' | '4-up';
  sheetSize: 'A4' | 'Letter';
  orientation: 'landscape' | 'portrait';
  drawCutLines: boolean;
  marginPt: number;
}

export async function formatBookletPdf(
  sourceBytes: Uint8Array,
  options: BookletFormatOptions
): Promise<Uint8Array> {
  const sourceDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const targetDoc = await PDFDocument.create();
  const totalSourcePages = sourceDoc.getPageCount();

  if (totalSourcePages === 0) {
    return sourceBytes;
  }

  // Base dimensions in points (1 inch = 72 pt)
  // A4: 595.28 x 841.89 pt, Letter: 612 x 792 pt
  let sheetW = options.sheetSize === 'Letter' ? 612 : 595.28;
  let sheetH = options.sheetSize === 'Letter' ? 792 : 841.89;

  // For 2-up standard layout, landscape is typical. For portrait, swap dimensions.
  if (options.orientation === 'landscape') {
    if (sheetW < sheetH) {
      const tmp = sheetW;
      sheetW = sheetH;
      sheetH = tmp;
    }
  } else {
    if (sheetW > sheetH) {
      const tmp = sheetW;
      sheetW = sheetH;
      sheetH = tmp;
    }
  }

  const margin = options.marginPt || 16;
  const usableW = sheetW - margin * 2;
  const usableH = sheetH - margin * 2;

  const is2Up = options.mode === '2-up';
  const pagesPerSheet = is2Up ? 2 : 4;

  for (let i = 0; i < totalSourcePages; i += pagesPerSheet) {
    const sheet = targetDoc.addPage([sheetW, sheetH]);

    if (is2Up) {
      // 2 columns side-by-side
      const cellW = usableW / 2;
      const cellH = usableH;

      for (let slot = 0; slot < 2; slot++) {
        const pageIndex = i + slot;
        if (pageIndex >= totalSourcePages) break;

        const origPage = sourceDoc.getPage(pageIndex);
        const embedded = await targetDoc.embedPage(origPage);
        const { width: origW, height: origH } = origPage.getSize();

        // Fit inside cell preserving aspect ratio with padding
        const pad = 8;
        const targetCellW = cellW - pad * 2;
        const targetCellH = cellH - pad * 2;
        const scale = Math.min(targetCellW / origW, targetCellH / origH);

        const scaledW = origW * scale;
        const scaledH = origH * scale;

        const cellX = margin + slot * cellW;
        const cellY = margin;

        // Center within cell
        const drawX = cellX + (cellW - scaledW) / 2;
        const drawY = cellY + (cellH - scaledH) / 2;

        sheet.drawPage(embedded, {
          x: drawX,
          y: drawY,
          width: scaledW,
          height: scaledH,
        });

        // Thin bounding box around page
        sheet.drawRectangle({
          x: drawX,
          y: drawY,
          width: scaledW,
          height: scaledH,
          borderColor: rgb(0.85, 0.85, 0.88),
          borderWidth: 0.5,
          opacity: 0.6,
        });
      }

      // Draw center fold / cut line if enabled
      if (options.drawCutLines) {
        const midX = sheetW / 2;
        sheet.drawLine({
          start: { x: midX, y: margin / 2 },
          end: { x: midX, y: sheetH - margin / 2 },
          color: rgb(0.65, 0.65, 0.7),
          thickness: 0.75,
          opacity: 0.5,
          dashArray: [4, 4],
        });
      }
    } else {
      // 4-up: 2x2 grid (2 columns x 2 rows)
      const cellW = usableW / 2;
      const cellH = usableH / 2;

      for (let slot = 0; slot < 4; slot++) {
        const pageIndex = i + slot;
        if (pageIndex >= totalSourcePages) break;

        const origPage = sourceDoc.getPage(pageIndex);
        const embedded = await targetDoc.embedPage(origPage);
        const { width: origW, height: origH } = origPage.getSize();

        const col = slot % 2;
        const row = Math.floor(slot / 2); // 0 = top, 1 = bottom

        const pad = 6;
        const targetCellW = cellW - pad * 2;
        const targetCellH = cellH - pad * 2;
        const scale = Math.min(targetCellW / origW, targetCellH / origH);

        const scaledW = origW * scale;
        const scaledH = origH * scale;

        const cellX = margin + col * cellW;
        // In PDF coordinate system, row 0 is at top (high Y)
        const cellY = margin + (1 - row) * cellH;

        const drawX = cellX + (cellW - scaledW) / 2;
        const drawY = cellY + (cellH - scaledH) / 2;

        sheet.drawPage(embedded, {
          x: drawX,
          y: drawY,
          width: scaledW,
          height: scaledH,
        });

        sheet.drawRectangle({
          x: drawX,
          y: drawY,
          width: scaledW,
          height: scaledH,
          borderColor: rgb(0.85, 0.85, 0.88),
          borderWidth: 0.5,
          opacity: 0.6,
        });
      }

      // Draw cross cut-lines if enabled
      if (options.drawCutLines) {
        const midX = sheetW / 2;
        const midY = sheetH / 2;

        // Vertical line
        sheet.drawLine({
          start: { x: midX, y: margin / 2 },
          end: { x: midX, y: sheetH - margin / 2 },
          color: rgb(0.65, 0.65, 0.7),
          thickness: 0.75,
          opacity: 0.5,
          dashArray: [4, 4],
        });

        // Horizontal line
        sheet.drawLine({
          start: { x: margin / 2, y: midY },
          end: { x: sheetW - margin / 2, y: midY },
          color: rgb(0.65, 0.65, 0.7),
          thickness: 0.75,
          opacity: 0.5,
          dashArray: [4, 4],
        });
      }
    }
  }

  return await targetDoc.save({ useObjectStreams: true });
}

// 20. SMART BOOKMARKS & INTERACTIVE TABLE OF CONTENTS
export interface BookmarkItem {
  id: string;
  title: string;
  pageNumber: number; // 1-indexed
  level?: number;
}

export async function addBookmarksToPdf(
  sourceBytes: Uint8Array,
  bookmarks: BookmarkItem[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const context = doc.context;
  const pageCount = doc.getPageCount();

  if (bookmarks.length === 0 || pageCount === 0) {
    return sourceBytes;
  }

  // Create Outline hierarchy in PDF document catalog
  const outlinesDictRef = context.nextRef();
  const outlinesDict = context.obj({
    Type: 'Outlines',
    Count: bookmarks.length,
  });

  const itemRefs: any[] = [];
  for (let i = 0; i < bookmarks.length; i++) {
    itemRefs.push(context.nextRef());
  }

  outlinesDict.set(PDFName.of('First'), itemRefs[0]);
  outlinesDict.set(PDFName.of('Last'), itemRefs[itemRefs.length - 1]);
  context.assign(outlinesDictRef, outlinesDict);

  for (let i = 0; i < bookmarks.length; i++) {
    const bm = bookmarks[i];
    const targetPageIdx = Math.max(0, Math.min(pageCount - 1, bm.pageNumber - 1));
    const pageRef = doc.getPage(targetPageIdx).ref;

    const destArray = context.obj([pageRef, PDFName.of('Fit')]);

    const itemDict: Record<string, any> = {
      Title: PDFHexString.fromText(bm.title),
      Parent: outlinesDictRef,
      Dest: destArray,
    };

    if (i > 0) {
      itemDict.Prev = itemRefs[i - 1];
    }
    if (i < bookmarks.length - 1) {
      itemDict.Next = itemRefs[i + 1];
    }

    context.assign(itemRefs[i], context.obj(itemDict));
  }

  doc.catalog.set(PDFName.of('Outlines'), outlinesDictRef);
  return await doc.save({ useObjectStreams: true });
}

// 21. INK SAVER & GRAYSCALE CONVERTER
export interface InkSaverOptions {
  mode: 'grayscale' | 'ink-saver' | 'monochrome';
  contrastThreshold?: number; // 0..255 (default ~210 for ink-saver background removal)
  quality?: number; // 0.1..1.0
}

export async function convertPdfToInkSaver(
  sourceBytes: Uint8Array,
  options: InkSaverOptions
): Promise<Uint8Array> {
  const pdfjsDoc = await loadPdfDocument(sourceBytes);
  const targetDoc = await PDFDocument.create();
  const totalPages = pdfjsDoc.numPages;

  const threshold = options.contrastThreshold ?? 210;
  const quality = options.quality ?? 0.85;

  for (let p = 1; p <= totalPages; p++) {
    const page = await pdfjsDoc.getPage(p);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport } as any).promise;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    applyInkSaverToImageData(imgData, options.mode, threshold);

    ctx.putImageData(imgData, 0, 0);

    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const embeddedImg = await targetDoc.embedJpg(dataUrl);
    const unscaledViewport = page.getViewport({ scale: 1.0 });
    const newPage = targetDoc.addPage([unscaledViewport.width, unscaledViewport.height]);
    newPage.drawImage(embeddedImg, {
      x: 0,
      y: 0,
      width: unscaledViewport.width,
      height: unscaledViewport.height,
    });
  }

  return await targetDoc.save({ useObjectStreams: true });
}

// 22. WIPE PDF METADATA
export async function wipePdfMetadata(sourceBytes: Uint8Array): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('PDF Suite');
  doc.setCreator('PDF Suite');
  try {
    doc.catalog.delete(PDFName.of('Metadata'));
  } catch {
    // ignore
  }
  return await doc.save({ useObjectStreams: true });
}

// 23. BAKE INTERACTIVE FORM FIELDS
export interface FormFieldValue {
  id: string;
  type: 'text' | 'checkbox' | 'date';
  pageNumber: number; // 1-indexed
  x: number; // pt coordinates
  y: number;
  width: number;
  height: number;
  value: string | boolean;
  fontSize?: number;
}

export async function bakeFormFieldsOnPdf(
  sourceBytes: Uint8Array,
  fields: FormFieldValue[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const totalPages = doc.getPageCount();

  for (const field of fields) {
    const pageIndex = field.pageNumber - 1;
    if (pageIndex < 0 || pageIndex >= totalPages) continue;
    const page = doc.getPage(pageIndex);
    const { height: pageH } = page.getSize();

    const pdfY = pageH - field.y - field.height;

    if (field.type === 'checkbox') {
      page.drawRectangle({
        x: field.x,
        y: pdfY,
        width: field.width,
        height: field.height,
        borderColor: rgb(0.2, 0.2, 0.2),
        borderWidth: 1.5,
        color: rgb(1, 1, 1),
      });

      if (field.value === true || field.value === 'true') {
        const checkSize = Math.min(field.width, field.height) * 0.75;
        page.drawText('X', {
          x: field.x + (field.width - checkSize) / 2 + 1,
          y: pdfY + (field.height - checkSize) / 2,
          size: checkSize,
          font,
          color: rgb(0.1, 0.5, 0.2),
        });
      }
    } else {
      const strVal = String(field.value || '');
      if (strVal.trim()) {
        const fs = field.fontSize || 12;
        page.drawText(strVal, {
          x: field.x + 3,
          y: pdfY + (field.height - fs) / 2 + 1,
          size: fs,
          font,
          color: rgb(0.05, 0.05, 0.1),
        });
      }
    }
  }

  return await doc.save({ useObjectStreams: true });
}

// 21. UNLOCK PDF PERMISSIONS
export async function unlockPdfPermissions(
  sourceBytes: Uint8Array,
  _password?: string
): Promise<Uint8Array> {
  const sourceDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const targetDoc = await PDFDocument.create();
  copyDocumentMetadata(sourceDoc, targetDoc);
  const totalPages = sourceDoc.getPageCount();
  if (totalPages > 0) {
    const indices = Array.from({ length: totalPages }, (_, i) => i);
    const copiedPages = await targetDoc.copyPages(sourceDoc, indices);
    copiedPages.forEach((page) => targetDoc.addPage(page));
  }
  return await targetDoc.save({ useObjectStreams: true });
}

// 22. MULTI-PAGE N-UP GRID IMPOSITION
export interface NUpGridOptions {
  layout: '2x1' | '2x2' | '3x3';
  sheetSize: 'A4' | 'A3' | 'Letter';
  orientation: 'landscape' | 'portrait';
  drawCutLines: boolean;
  drawPageBorders: boolean;
  marginPt: number;
  gutterPt: number;
}

export async function formatNUpGridPdf(
  sourceBytes: Uint8Array,
  options: NUpGridOptions
): Promise<Uint8Array> {
  const sourceDoc = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const targetDoc = await PDFDocument.create();
  const totalSourcePages = sourceDoc.getPageCount();

  if (totalSourcePages === 0) {
    return sourceBytes;
  }

  // Base dimensions in points (72 points = 1 inch)
  // A4: 595.28 x 841.89, A3: 841.89 x 1190.55, Letter: 612 x 792
  let sheetW = 595.28;
  let sheetH = 841.89;

  if (options.sheetSize === 'A3') {
    sheetW = 841.89;
    sheetH = 1190.55;
  } else if (options.sheetSize === 'Letter') {
    sheetW = 612;
    sheetH = 792;
  }

  if (options.orientation === 'landscape') {
    if (sheetW < sheetH) {
      const temp = sheetW;
      sheetW = sheetH;
      sheetH = temp;
    }
  } else {
    if (sheetW > sheetH) {
      const temp = sheetW;
      sheetW = sheetH;
      sheetH = temp;
    }
  }

  // Determine grid dimensions (cols x rows)
  let cols = 2;
  let rows = 1;
  if (options.layout === '2x1') {
    if (options.orientation === 'portrait') {
      cols = 1;
      rows = 2;
    } else {
      cols = 2;
      rows = 1;
    }
  } else if (options.layout === '2x2') {
    cols = 2;
    rows = 2;
  } else if (options.layout === '3x3') {
    cols = 3;
    rows = 3;
  }

  const pagesPerSheet = cols * rows;
  const margin = options.marginPt || 16;
  const gutter = options.gutterPt || 8;

  const usableW = sheetW - margin * 2 - (cols - 1) * gutter;
  const usableH = sheetH - margin * 2 - (rows - 1) * gutter;

  const cellW = usableW / cols;
  const cellH = usableH / rows;

  for (let i = 0; i < totalSourcePages; i += pagesPerSheet) {
    const sheet = targetDoc.addPage([sheetW, sheetH]);

    for (let slot = 0; slot < pagesPerSheet; slot++) {
      const pageIndex = i + slot;
      if (pageIndex >= totalSourcePages) break;

      const col = slot % cols;
      const row = Math.floor(slot / cols);

      const origPage = sourceDoc.getPage(pageIndex);
      const embedded = await targetDoc.embedPage(origPage);
      const { width: origW, height: origH } = origPage.getSize();

      // Fit preserving aspect ratio with inner cell padding
      const pad = 4;
      const targetCellW = Math.max(1, cellW - pad * 2);
      const targetCellH = Math.max(1, cellH - pad * 2);
      const scale = Math.min(targetCellW / origW, targetCellH / origH);

      const scaledW = origW * scale;
      const scaledH = origH * scale;

      const cellX = margin + col * (cellW + gutter);
      // PDF coordinate (0,0) is bottom-left, row 0 is top row
      const cellY = sheetH - margin - (row + 1) * cellH - row * gutter;

      const drawX = cellX + (cellW - scaledW) / 2;
      const drawY = cellY + (cellH - scaledH) / 2;

      sheet.drawPage(embedded, {
        x: drawX,
        y: drawY,
        width: scaledW,
        height: scaledH,
      });

      if (options.drawPageBorders) {
        sheet.drawRectangle({
          x: drawX,
          y: drawY,
          width: scaledW,
          height: scaledH,
          borderColor: rgb(0.8, 0.8, 0.85),
          borderWidth: 0.5,
          opacity: 0.7,
        });
      }
    }

    // Draw cut lines between rows and columns if enabled
    if (options.drawCutLines) {
      // Vertical cut lines between columns
      for (let c = 1; c < cols; c++) {
        const cutX = margin + c * cellW + (c - 0.5) * gutter;
        sheet.drawLine({
          start: { x: cutX, y: margin / 2 },
          end: { x: cutX, y: sheetH - margin / 2 },
          thickness: 0.6,
          color: rgb(0.55, 0.55, 0.6),
          dashArray: [4, 4],
          opacity: 0.7,
        });
      }

      // Horizontal cut lines between rows
      for (let r = 1; r < rows; r++) {
        const cutY = sheetH - margin - r * cellH - (r - 0.5) * gutter;
        sheet.drawLine({
          start: { x: margin / 2, y: cutY },
          end: { x: sheetW - margin / 2, y: cutY },
          thickness: 0.6,
          color: rgb(0.55, 0.55, 0.6),
          dashArray: [4, 4],
          opacity: 0.7,
        });
      }
    }
  }

  return await targetDoc.save({ useObjectStreams: true });
}

// 23. BATCH MERGE WITH CONTINUOUS NUMBERING
export interface ContinuousNumberingOptions {
  position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right' | 'top-left';
  format: 'page-x-of-y' | 'page-x' | 'dash-x-dash' | 'x-slash-y' | 'custom';
  customPattern?: string; // e.g. "Doc - Page {n}"
  fontSize: number;
  startNumber: number;
  marginPt: number;
  skipFirstPage: boolean;
  colorHex?: string;
  headerText?: string;
}

export async function mergePdfWithContinuousNumbering(
  files: { bytes: Uint8Array; name: string }[],
  options: ContinuousNumberingOptions
): Promise<Uint8Array> {
  const mergedDoc = await PDFDocument.create();
  let firstDocMetadataCopied = false;

  // 1. Merge all documents in order
  for (const file of files) {
    const doc = await PDFDocument.load(file.bytes, { ignoreEncryption: true });
    if (!firstDocMetadataCopied) {
      copyDocumentMetadata(doc, mergedDoc);
      firstDocMetadataCopied = true;
    }
    const copiedPages = await mergedDoc.copyPages(doc, doc.getPageIndices());
    copiedPages.forEach((page) => mergedDoc.addPage(page));
  }

  const totalPages = mergedDoc.getPageCount();
  if (totalPages === 0) {
    return await mergedDoc.save({ useObjectStreams: true });
  }

  const font = await mergedDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await mergedDoc.embedFont(StandardFonts.HelveticaBold);
  const colorRgb = hexToRgb(options.colorHex || '#111827');
  const textColor = rgb(colorRgb.r, colorRgb.g, colorRgb.b);

  const effectiveTotal = options.skipFirstPage ? Math.max(1, totalPages - 1) : totalPages;
  const startIndex = options.skipFirstPage ? 1 : 0;

  for (let i = 0; i < totalPages; i++) {
    if (options.skipFirstPage && i === 0) continue;

    const page = mergedDoc.getPage(i);
    const { width: pageW, height: pageH } = page.getSize();
    const currentNumber = options.startNumber + (i - startIndex);

    // Format page string
    let pageStr = `Page ${currentNumber} of ${effectiveTotal}`;
    if (options.format === 'page-x') {
      pageStr = `Page ${currentNumber}`;
    } else if (options.format === 'dash-x-dash') {
      pageStr = `- ${currentNumber} -`;
    } else if (options.format === 'x-slash-y') {
      pageStr = `${currentNumber} / ${effectiveTotal}`;
    } else if (options.format === 'custom' && options.customPattern) {
      pageStr = options.customPattern
        .replace(/{n}/g, String(currentNumber))
        .replace(/{total}/g, String(effectiveTotal));
    }

    const fontSize = options.fontSize || 10;
    const textWidth = font.widthOfTextAtSize(pageStr, fontSize);
    const margin = options.marginPt || 25;

    // Calculate X and Y coordinates based on position
    let x = (pageW - textWidth) / 2;
    let y = margin;

    if (options.position === 'bottom-left') {
      x = margin;
      y = margin;
    } else if (options.position === 'bottom-center') {
      x = (pageW - textWidth) / 2;
      y = margin;
    } else if (options.position === 'bottom-right') {
      x = pageW - margin - textWidth;
      y = margin;
    } else if (options.position === 'top-left') {
      x = margin;
      y = pageH - margin - fontSize;
    } else if (options.position === 'top-center') {
      x = (pageW - textWidth) / 2;
      y = pageH - margin - fontSize;
    } else if (options.position === 'top-right') {
      x = pageW - margin - textWidth;
      y = pageH - margin - fontSize;
    }

    // Draw header text if specified and position is footer
    if (options.headerText && options.headerText.trim()) {
      const headerStr = options.headerText.trim();
      const headerFontSize = Math.max(8, fontSize - 1);
      const headerY = pageH - margin - headerFontSize;
      page.drawText(headerStr, {
        x: margin,
        y: headerY,
        size: headerFontSize,
        font: boldFont,
        color: rgb(0.3, 0.3, 0.35),
      });
    }

    page.drawText(pageStr, {
      x,
      y,
      size: fontSize,
      font,
      color: textColor,
    });
  }

  return await mergedDoc.save({ useObjectStreams: true });
}


