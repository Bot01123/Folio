import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import type {
  BatesConfig,
  BackgroundConfig,
  CropConfig,
  DocumentBookmark,
  DocumentMetadata,
  FormField,
  HeaderFooterConfig,
  PageInfo,
  PdfAnnotation,
  PdfTabDocument,
  ScanEnhanceConfig,
  WatermarkConfig,
} from '../types/pdf';
import {
  MM_TO_PT,
  computeHexRgb,
  defaultHeaderFooter,
  formatBatesNumber,
  normalizedRectToPdfBox,
  parsePageRange,
  replaceDynamicTokens,
  toWinAnsiSafe,
} from './pdfMath';
import { hasCjkText, loadUnicodeFonts, wrapTextForWidth } from './pdfFonts';

// Configure local bundled worker for offline & Tauri/Electron macOS readiness
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerUrl;

export interface ParsedPdfResult {
  pageCount: number;
  pages: PageInfo[];
  metadata: DocumentMetadata;
  bookmarks: DocumentBookmark[];
  pdfDoc: pdfjsLib.PDFDocumentProxy;
}

export async function openPdfJsDocument(
  bytes: Uint8Array,
  password?: string
): Promise<pdfjsLib.PDFDocumentProxy> {
  // Clone so PDF.js worker transfer never detaches caller's Uint8Array
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const loadingTask = pdfjsLib.getDocument({
    data: copy,
    password: password || undefined,
  });
  return loadingTask.promise;
}

export async function parsePdfDetails(
  bytes: Uint8Array,
  fileName: string,
  password?: string
): Promise<ParsedPdfResult> {
  const pdfDoc = await openPdfJsDocument(bytes, password);
  const pages: PageInfo[] = [];

  for (let i = 1; i <= pdfDoc.numPages; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    let text = '';
    try {
      const content = await page.getTextContent();
      const lines: string[] = [];
      let currentLine = '';
      let lastY: number | null = null;
      for (const item of content.items) {
        if ('str' in item) {
          const y = item.transform?.[5] ?? 0;
          if (lastY !== null && Math.abs(y - lastY) > 6) {
            if (currentLine.trim()) lines.push(currentLine.trim());
            currentLine = item.str;
          } else {
            currentLine += (currentLine && item.str ? ' ' : '') + item.str;
          }
          lastY = y;
        }
      }
      if (currentLine.trim()) lines.push(currentLine.trim());
      text = lines.join('\n');
    } catch {
      text = '';
    }
    pages.push({
      index: i - 1,
      widthPt: viewport.width,
      heightPt: viewport.height,
      rotation: page.rotate || 0,
      text,
    });
  }

  let metadata: DocumentMetadata = {
    title: fileName.replace(/\.pdf$/i, ''),
    author: '',
    subject: '',
    keywords: '',
    creator: 'Folio',
    producer: 'Folio PDF Motoru',
    language: 'tr-TR',
  };

  try {
    const metaResult = await pdfDoc.getMetadata();
    const info = (metaResult?.info || {}) as Record<string, unknown>;
    metadata = {
      title: typeof info.Title === 'string' && info.Title.trim() ? info.Title : metadata.title,
      author: typeof info.Author === 'string' ? info.Author : '',
      subject: typeof info.Subject === 'string' ? info.Subject : '',
      keywords: typeof info.Keywords === 'string' ? info.Keywords : '',
      creator: typeof info.Creator === 'string' ? info.Creator : metadata.creator,
      producer: typeof info.Producer === 'string' ? info.Producer : metadata.producer,
      language: typeof info.Language === 'string' ? info.Language : 'tr-TR',
    };
  } catch {
    // ignore metadata read failure
  }

  const bookmarks: DocumentBookmark[] = [];
  try {
    const outline = await pdfDoc.getOutline();
    if (Array.isArray(outline)) {
      const walk = async (items: typeof outline, depth = 0) => {
        for (const item of items) {
          let pageIndex = 0;
          try {
            if (typeof item.dest === 'string') {
              const dest = await pdfDoc.getDestination(item.dest);
              if (dest && dest[0]) pageIndex = await pdfDoc.getPageIndex(dest[0] as never);
            } else if (Array.isArray(item.dest) && item.dest[0]) {
              pageIndex = await pdfDoc.getPageIndex(item.dest[0] as never);
            }
          } catch {
            pageIndex = 0;
          }
          bookmarks.push({
            id: `bm-pdf-${bookmarks.length}-${pageIndex}`,
            title: `${depth > 0 ? '  '.repeat(depth) : ''}${item.title}`,
            pageIndex,
            source: 'pdf',
          });
          if (item.items && item.items.length > 0 && depth < 3) {
            await walk(item.items, depth + 1);
          }
        }
      };
      await walk(outline);
    }
  } catch {
    // no outline
  }

  return {
    pageCount: pdfDoc.numPages,
    pages,
    metadata,
    bookmarks,
    pdfDoc,
  };
}

export async function renderPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageIndex: number,
  canvas: HTMLCanvasElement,
  scale: number,
  scanEnhance?: ScanEnhanceConfig
): Promise<{ width: number; height: number }> {
  const page = await pdfDoc.getPage(pageIndex + 1);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const viewport = page.getViewport({ scale });
  const renderViewport = page.getViewport({ scale: scale * dpr });

  canvas.width = Math.max(1, Math.floor(renderViewport.width));
  canvas.height = Math.max(1, Math.floor(renderViewport.height));
  canvas.style.width = `${Math.floor(viewport.width)}px`;
  canvas.style.height = `${Math.floor(viewport.height)}px`;

  const ctx = canvas.getContext('2d');
  if (!ctx) return { width: viewport.width, height: viewport.height };

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvas,
    canvasContext: ctx,
    viewport: renderViewport,
  }).promise;

  if (
    scanEnhance &&
    (scanEnhance.grayscale ||
      scanEnhance.highContrast ||
      scanEnhance.brightness !== 0 ||
      scanEnhance.contrast !== 0 ||
      scanEnhance.threshold > 0)
  ) {
    applyScanFiltersToCanvas(ctx, canvas.width, canvas.height, scanEnhance);
  }

  return { width: viewport.width, height: viewport.height };
}

export function applyScanFiltersToCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cfg: ScanEnhanceConfig
): void {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const brightOffset = cfg.brightness * 2.1;
  const contrastFactor = Math.pow((cfg.contrast + (cfg.highContrast ? 35 : 0) + 100) / 100, 2);
  const useGray = cfg.grayscale || cfg.threshold > 0;

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];

    if (useGray) {
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      r = luma;
      g = luma;
      b = luma;
    }

    r = (r - 128) * contrastFactor + 128 + brightOffset;
    g = (g - 128) * contrastFactor + 128 + brightOffset;
    b = (b - 128) * contrastFactor + 128 + brightOffset;

    if (cfg.threshold > 0) {
      const v = r >= cfg.threshold ? 255 : 0;
      r = v;
      g = v;
      b = v;
    }

    data[i] = Math.min(255, Math.max(0, r));
    data[i + 1] = Math.min(255, Math.max(0, g));
    data[i + 2] = Math.min(255, Math.max(0, b));
  }
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Renders crisp UTF-8 Turkish text to a transparent PNG data URL for lossless embedding in pdf-lib.
 * Avoids WinAnsiEncoding crashes on ğ, Ğ, ı, İ, ş, Ş!
 */
function renderTextToPngBytes(params: {
  text: string;
  fontSizePx: number;
  color: string;
  bold?: boolean;
  italic?: boolean;
  fontFamily?: string;
  rotationDeg?: number;
  opacity?: number;
  border?: boolean;
  bgFill?: string;
  padding?: number;
}): { pngDataUrl: string; widthPt: number; heightPt: number } {
  const {
    text,
    fontSizePx,
    color,
    bold = false,
    italic = false,
    fontFamily = '"DM Sans", -apple-system, sans-serif',
    rotationDeg = 0,
    opacity = 1,
    border = false,
    bgFill,
    padding = 8,
  } = params;

  const scale = 2;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const fontSpec = `${italic ? 'italic ' : ''}${bold ? '700 ' : '500 '}${fontSizePx * scale}px ${fontFamily}`;
  ctx.font = fontSpec;
  const lines = text.split('\n');
  let maxW = 0;
  for (const line of lines) {
    maxW = Math.max(maxW, ctx.measureText(line || ' ').width);
  }
  const lineHeight = fontSizePx * scale * 1.28;
  const pad = padding * scale;
  const rawW = Math.ceil(maxW + pad * 2);
  const rawH = Math.ceil(lines.length * lineHeight + pad * 2);

  const rad = (rotationDeg * Math.PI) / 180;
  const rotW = Math.ceil(Math.abs(rawW * Math.cos(rad)) + Math.abs(rawH * Math.sin(rad)) + 8);
  const rotH = Math.ceil(Math.abs(rawW * Math.sin(rad)) + Math.abs(rawH * Math.cos(rad)) + 8);

  canvas.width = Math.max(8, rotW);
  canvas.height = Math.max(8, rotH);

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(rad);

  if (bgFill) {
    ctx.fillStyle = bgFill;
    ctx.fillRect(-rawW / 2, -rawH / 2, rawW, rawH);
  }
  if (border) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, fontSizePx * 0.14);
    ctx.strokeRect(-rawW / 2 + 4, -rawH / 2 + 4, rawW - 8, rawH - 8);
  }

  ctx.font = fontSpec;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = -((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, idx) => {
    ctx.fillText(line, 0, startY + idx * lineHeight);
  });
  ctx.restore();

  return {
    pngDataUrl: canvas.toDataURL('image/png'),
    widthPt: canvas.width / scale,
    heightPt: canvas.height / scale,
  };
}

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] || '';
  const binary = atob(base64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export function createDefaultTabDocument(
  id: string,
  name: string,
  bytes: Uint8Array,
  parsed: ParsedPdfResult,
  password?: string
): PdfTabDocument {
  return {
    id,
    name,
    bytes,
    originalBytesLength: bytes.byteLength,
    pageCount: parsed.pageCount,
    pages: parsed.pages,
    metadata: parsed.metadata,
    bookmarks: parsed.bookmarks,
    attachments: [],
    annotations: [],
    formFields: [],
    watermark: {
      enabled: false,
      text: 'TASLAK',
      color: '#C8282B',
      opacity: 0.16,
      fontSize: 56,
      rotation: -32,
      pageRange: '',
      position: 'center',
    },
    headerFooter: defaultHeaderFooter(),
    bates: {
      enabled: false,
      prefix: 'KGT-',
      suffix: '',
      startNumber: 1,
      digits: 6,
      position: 'bottom-right',
      fontSize: 9,
      color: '#374151',
    },
    crop: {
      topMm: 0,
      rightMm: 0,
      bottomMm: 0,
      leftMm: 0,
      applyToAll: true,
    },
    background: {
      enabled: false,
      color: '#FAF6EE',
      opacity: 0.65,
    },
    scanEnhance: {
      grayscale: false,
      highContrast: false,
      brightness: 0,
      contrast: 0,
      deskewDeg: 0,
      threshold: 0,
    },
    isModified: false,
    lastModified: new Date().toISOString(),
    password,
  };
}

/**
 * Exports a PDF with all annotations, forms, watermarks, headers/footers, Bates numbers,
 * crop boxes, background tint, redactions, and metadata permanently written via pdf-lib.
 */
export async function exportModifiedPdf(
  doc: PdfTabDocument,
  options?: { flattenAll?: boolean; stripMetadata?: boolean }
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(doc.bytes, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const unicodeFonts = await loadUnicodeFonts(pdfDoc);
  const fallbackFont = unicodeFonts ? null : await pdfDoc.embedFont(StandardFonts.Helvetica);
  const labelFont = unicodeFonts ? unicodeFonts.regular : fallbackFont!;
  const safeStr = (val: string) =>
    unicodeFonts && !hasCjkText(val) ? val : toWinAnsiSafe(val);

  // Metadata
  if (options?.stripMetadata) {
    pdfDoc.setTitle('');
    pdfDoc.setAuthor('');
    pdfDoc.setSubject('');
    pdfDoc.setKeywords([]);
    pdfDoc.setCreator('');
    pdfDoc.setProducer('');
  } else {
    pdfDoc.setTitle(doc.metadata.title || '');
    pdfDoc.setAuthor(doc.metadata.author || '');
    pdfDoc.setSubject(doc.metadata.subject || '');
    pdfDoc.setKeywords(
      doc.metadata.keywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
    );
    pdfDoc.setCreator(doc.metadata.creator || 'Folio');
    pdfDoc.setProducer(doc.metadata.producer || 'Folio PDF Motoru');
  }

  // Watermark targets
  const wmTargets = new Set(parsePageRange(doc.watermark.pageRange, pages.length));
  const hfTargets = new Set(parsePageRange(doc.headerFooter.pageRange, pages.length));

  // Pre-render watermark PNG once if enabled
  let wmEmbed: { img: Awaited<ReturnType<typeof pdfDoc.embedPng>>; w: number; h: number } | null = null;
  if (doc.watermark.enabled && doc.watermark.text.trim()) {
    const rendered = renderTextToPngBytes({
      text: doc.watermark.text,
      fontSizePx: doc.watermark.fontSize,
      color: doc.watermark.color,
      bold: true,
      rotationDeg: doc.watermark.rotation,
      opacity: doc.watermark.opacity,
      padding: 10,
    });
    const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
    wmEmbed = { img, w: rendered.widthPt, h: rendered.heightPt };
  }

  for (let i = 0; i < pages.length; i++) {
    const page = pages[i];
    const { width: pageW, height: pageH } = page.getSize();

    // Background tint
    if (doc.background.enabled) {
      const bg = computeHexRgb(doc.background.color);
      page.drawRectangle({
        x: 0,
        y: 0,
        width: pageW,
        height: pageH,
        color: rgb(bg.r, bg.g, bg.b),
        opacity: doc.background.opacity * 0.25,
      });
    }

    // Crop Box
    if (
      doc.crop.topMm > 0 ||
      doc.crop.rightMm > 0 ||
      doc.crop.bottomMm > 0 ||
      doc.crop.leftMm > 0
    ) {
      const t = doc.crop.topMm * MM_TO_PT;
      const r = doc.crop.rightMm * MM_TO_PT;
      const b = doc.crop.bottomMm * MM_TO_PT;
      const l = doc.crop.leftMm * MM_TO_PT;
      const cropW = Math.max(72, pageW - l - r);
      const cropH = Math.max(72, pageH - t - b);
      page.setCropBox(l, b, cropW, cropH);
    }

    // Watermark
    if (wmEmbed && wmTargets.has(i)) {
      if (doc.watermark.position === 'tile') {
        const stepX = Math.max(180, wmEmbed.w * 1.15);
        const stepY = Math.max(150, wmEmbed.h * 1.25);
        for (let wx = 40; wx < pageW; wx += stepX) {
          for (let wy = 40; wy < pageH; wy += stepY) {
            page.drawImage(wmEmbed.img, {
              x: wx - wmEmbed.w / 2,
              y: wy - wmEmbed.h / 2,
              width: wmEmbed.w,
              height: wmEmbed.h,
            });
          }
        }
      } else {
        const posY =
          doc.watermark.position === 'top'
            ? pageH * 0.78 - wmEmbed.h / 2
            : doc.watermark.position === 'bottom'
              ? pageH * 0.22 - wmEmbed.h / 2
              : (pageH - wmEmbed.h) / 2;
        page.drawImage(wmEmbed.img, {
          x: (pageW - wmEmbed.w) / 2,
          y: posY,
          width: wmEmbed.w,
          height: wmEmbed.h,
        });
      }
    }

    // Header & Footer
    if (doc.headerFooter.enabled && hfTargets.has(i)) {
      const ctx = { page: i + 1, total: pages.length, fileName: doc.name };
      const drawHf = async (raw: string, align: 'left' | 'center' | 'right', isTop: boolean) => {
        if (!raw.trim()) return;
        const resolved = replaceDynamicTokens(raw, ctx);
        const rendered = renderTextToPngBytes({
          text: resolved,
          fontSizePx: doc.headerFooter.fontSize,
          color: doc.headerFooter.color,
          padding: 2,
        });
        const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
        const margin = doc.headerFooter.marginPt || 24;
        const x =
          align === 'left'
            ? margin
            : align === 'right'
              ? pageW - margin - rendered.widthPt
              : (pageW - rendered.widthPt) / 2;
        const y = isTop ? pageH - margin - rendered.heightPt : margin - 4;
        page.drawImage(img, { x, y, width: rendered.widthPt, height: rendered.heightPt });
      };
      await drawHf(doc.headerFooter.headerLeft, 'left', true);
      await drawHf(doc.headerFooter.headerCenter, 'center', true);
      await drawHf(doc.headerFooter.headerRight, 'right', true);
      await drawHf(doc.headerFooter.footerLeft, 'left', false);
      await drawHf(doc.headerFooter.footerCenter, 'center', false);
      await drawHf(doc.headerFooter.footerRight, 'right', false);
    }

    // Bates Numbering
    if (doc.bates.enabled) {
      const batesStr = formatBatesNumber(doc.bates, i);
      const rendered = renderTextToPngBytes({
        text: batesStr,
        fontSizePx: doc.bates.fontSize,
        color: doc.bates.color,
        fontFamily: '"JetBrains Mono", monospace',
        bold: true,
        padding: 3,
      });
      const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
      const pad = 20;
      const x = doc.bates.position.endsWith('right') ? pageW - pad - rendered.widthPt : pad;
      const y = doc.bates.position.startsWith('top') ? pageH - pad - rendered.heightPt : pad;
      page.drawImage(img, { x, y, width: rendered.widthPt, height: rendered.heightPt });
    }

    // Annotations on this page
    const pageAnnots = doc.annotations.filter((a) => a.pageIndex === i);
    for (const a of pageAnnots) {
      const box = normalizedRectToPdfBox(a, pageW, pageH);
      const c = computeHexRgb(a.color || '#14161A');

      if (a.kind === 'highlight') {
        page.drawRectangle({
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          color: rgb(c.r, c.g, c.b),
          opacity: a.opacity ?? 0.34,
        });
      } else if (a.kind === 'underline') {
        page.drawLine({
          start: { x: box.x, y: box.y },
          end: { x: box.x + box.width, y: box.y },
          thickness: Math.max(1.5, a.strokeWidth ?? 2),
          color: rgb(c.r, c.g, c.b),
        });
      } else if (a.kind === 'strikeout') {
        page.drawLine({
          start: { x: box.x, y: box.y + box.height / 2 },
          end: { x: box.x + box.width, y: box.y + box.height / 2 },
          thickness: Math.max(1.5, a.strokeWidth ?? 2),
          color: rgb(c.r, c.g, c.b),
        });
      } else if (a.kind === 'redact') {
        page.drawRectangle({
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          color: rgb(0, 0, 0),
          opacity: 1,
        });
      } else if (a.kind === 'rect') {
        const hasFill = a.fillColor && a.fillColor !== 'transparent';
        const fc = hasFill ? computeHexRgb(a.fillColor!) : null;
        page.drawRectangle({
          x: box.x,
          y: box.y,
          width: box.width,
          height: box.height,
          borderColor: rgb(c.r, c.g, c.b),
          borderWidth: a.strokeWidth ?? 2,
          color: fc ? rgb(fc.r, fc.g, fc.b) : undefined,
          opacity: hasFill ? 0.22 : undefined,
        });
      } else if (a.kind === 'ellipse') {
        page.drawEllipse({
          x: box.x + box.width / 2,
          y: box.y + box.height / 2,
          xScale: Math.max(4, box.width / 2),
          yScale: Math.max(4, box.height / 2),
          borderColor: rgb(c.r, c.g, c.b),
          borderWidth: a.strokeWidth ?? 2,
        });
      } else if ((a.kind === 'line' || a.kind === 'arrow') && a.points && a.points.length >= 2) {
        const p1 = a.points[0];
        const p2 = a.points[a.points.length - 1];
        page.drawLine({
          start: { x: p1.x * pageW, y: pageH - p1.y * pageH },
          end: { x: p2.x * pageW, y: pageH - p2.y * pageH },
          thickness: a.strokeWidth ?? 2,
          color: rgb(c.r, c.g, c.b),
        });
      } else if (a.kind === 'draw' && a.points && a.points.length >= 2) {
        for (let pi = 1; pi < a.points.length; pi++) {
          const prev = a.points[pi - 1];
          const curr = a.points[pi];
          page.drawLine({
            start: { x: prev.x * pageW, y: pageH - prev.y * pageH },
            end: { x: curr.x * pageW, y: pageH - curr.y * pageH },
            thickness: a.strokeWidth ?? 2,
            color: rgb(c.r, c.g, c.b),
          });
        }
      } else if (a.kind === 'text' && a.text?.trim()) {
        const rendered = renderTextToPngBytes({
          text: a.text,
          fontSizePx: a.fontSize || 13,
          color: a.color || '#14161A',
          bold: a.bold,
          italic: a.italic,
          opacity: a.opacity ?? 1,
          padding: 4,
        });
        const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
        page.drawImage(img, {
          x: box.x,
          y: box.y + Math.max(0, box.height - rendered.heightPt),
          width: Math.min(pageW - box.x, rendered.widthPt),
          height: rendered.heightPt,
        });
      } else if (a.kind === 'stamp' && a.stampLabel) {
        const label = a.stampSubtext ? `${a.stampLabel}\n${a.stampSubtext}` : a.stampLabel;
        const rendered = renderTextToPngBytes({
          text: label,
          fontSizePx: 14,
          color: a.color || '#C8282B',
          bold: true,
          rotationDeg: -8,
          opacity: 0.9,
          border: true,
          padding: 10,
        });
        const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
        page.drawImage(img, {
          x: box.x,
          y: box.y,
          width: Math.max(88, box.width),
          height: Math.max(38, box.height),
        });
      } else if ((a.kind === 'image' || a.kind === 'signature') && a.imageDataUrl) {
        try {
          const bytes = dataUrlToUint8Array(a.imageDataUrl);
          const embedded = a.imageDataUrl.includes('image/jpeg')
            ? await pdfDoc.embedJpg(bytes)
            : await pdfDoc.embedPng(bytes);
          page.drawImage(embedded, {
            x: box.x,
            y: box.y,
            width: Math.max(20, box.width),
            height: Math.max(12, box.height),
            opacity: a.opacity ?? 1,
          });
        } catch {
          // skip corrupt image
        }
      } else if (a.kind === 'fill-check') {
        const rendered = renderTextToPngBytes({
          text: '✓',
          fontSizePx: 18,
          color: a.color || '#14161A',
          bold: true,
          padding: 2,
        });
        const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
        page.drawImage(img, { x: box.x, y: box.y, width: 20, height: 20 });
      } else if (a.kind === 'fill-cross') {
        const rendered = renderTextToPngBytes({
          text: '✕',
          fontSizePx: 16,
          color: a.color || '#14161A',
          bold: true,
          padding: 2,
        });
        const img = await pdfDoc.embedPng(dataUrlToUint8Array(rendered.pngDataUrl));
        page.drawImage(img, { x: box.x, y: box.y, width: 20, height: 20 });
      } else if (a.kind === 'fill-dot') {
        page.drawCircle({
          x: box.x + 6,
          y: box.y + 6,
          size: 4.5,
          color: rgb(c.r, c.g, c.b),
        });
      }
    }
  }

  // Real AcroForm fields!
  if (doc.formFields.length > 0) {
    const form = pdfDoc.getForm();
    for (const f of doc.formFields) {
      const page = pages[f.pageIndex];
      if (!page) continue;
      const { width: pageW, height: pageH } = page.getSize();
      const box = normalizedRectToPdfBox(f, pageW, pageH);
      const safeName = `${toWinAnsiSafe(f.name || f.id)}_${f.id.slice(-4)}`;

      try {
        if (f.type === 'text') {
          const tf = form.createTextField(safeName);
          if (f.value) tf.setText(safeStr(f.value));
          if (f.multiline) tf.enableMultiline();
          if (f.readOnly) tf.enableReadOnly();
          tf.addToPage(page, {
            x: box.x,
            y: box.y,
            width: Math.max(40, box.width),
            height: Math.max(18, box.height),
            borderWidth: 1,
            borderColor: rgb(0.45, 0.5, 0.58),
            backgroundColor: rgb(0.97, 0.98, 1),
            font: labelFont,
          });
          tf.setFontSize(f.fontSize || 10);
        } else if (f.type === 'checkbox') {
          const cb = form.createCheckBox(safeName);
          if (f.checked) cb.check();
          cb.addToPage(page, {
            x: box.x,
            y: box.y,
            width: Math.max(14, Math.min(box.width, 26)),
            height: Math.max(14, Math.min(box.height, 26)),
            borderWidth: 1,
            borderColor: rgb(0.35, 0.4, 0.48),
          });
        } else if (f.type === 'dropdown') {
          const dd = form.createDropdown(safeName);
          const opts = (f.options && f.options.length > 0 ? f.options : ['Option 1', 'Option 2']).map(
            safeStr
          );
          dd.setOptions(opts);
          if (f.value) dd.select(safeStr(f.value));
          dd.addToPage(page, {
            x: box.x,
            y: box.y,
            width: Math.max(70, box.width),
            height: Math.max(20, box.height),
            borderWidth: 1,
            borderColor: rgb(0.45, 0.5, 0.58),
            font: labelFont,
          });
        } else if (f.type === 'radio') {
          const rg = form.createRadioGroup(safeName);
          rg.addOptionToPage(safeStr(f.label || 'Option'), page, {
            x: box.x,
            y: box.y,
            width: Math.max(14, Math.min(box.width, 22)),
            height: Math.max(14, Math.min(box.height, 22)),
            borderWidth: 1,
          });
          if (f.checked) rg.select(safeStr(f.label || 'Option'));
        } else if (f.type === 'signature') {
          page.drawRectangle({
            x: box.x,
            y: box.y,
            width: Math.max(80, box.width),
            height: Math.max(28, box.height),
            borderColor: rgb(0.78, 0.16, 0.17),
            borderWidth: 1,
            color: rgb(0.99, 0.96, 0.96),
          });
          page.drawText(safeStr(f.label || 'Signature'), {
            x: box.x + 6,
            y: box.y + Math.max(8, box.height / 2 - 4),
            size: 8,
            font: labelFont,
            color: rgb(0.6, 0.14, 0.15),
          });
        }
      } catch {
        // skip duplicate/invalid field errors gracefully
      }
    }
    if (options?.flattenAll) {
      try {
        form.flatten();
      } catch {
        // ignore
      }
    }
  }

  return pdfDoc.save({ useObjectStreams: true });
}

/**
 * Rasterizes modified document (true permanent redaction, grayscale print, or real size compression).
 */
export async function rasterizePdf(
  doc: PdfTabDocument,
  options: {
    scale: number;
    jpegQuality: number;
    grayscale?: boolean;
    scanEnhance?: ScanEnhanceConfig;
    stripAnnotations?: boolean;
  }
): Promise<Uint8Array> {
  // First bake overlays into bytes if not stripped
  const baseBytes = options.stripAnnotations
    ? doc.bytes
    : await exportModifiedPdf(doc, { flattenAll: true });

  const pdfJs = await openPdfJsDocument(baseBytes);
  const outDoc = await PDFDocument.create();

  for (let i = 0; i < pdfJs.numPages; i++) {
    const page = await pdfJs.getPage(i + 1);
    const ptViewport = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: options.scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Optional deskew rotation
    const deskewDeg = options.scanEnhance?.deskewDeg || 0;
    if (Math.abs(deskewDeg) > 0.05) {
      ctx.save();
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((deskewDeg * Math.PI) / 180);
      ctx.translate(-canvas.width / 2, -canvas.height / 2);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      ctx.restore();
    } else {
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    }

    if (options.grayscale || options.scanEnhance) {
      applyScanFiltersToCanvas(ctx, canvas.width, canvas.height, {
        grayscale: Boolean(options.grayscale || options.scanEnhance?.grayscale),
        highContrast: Boolean(options.scanEnhance?.highContrast),
        brightness: options.scanEnhance?.brightness || 0,
        contrast: options.scanEnhance?.contrast || 0,
        deskewDeg: 0,
        threshold: options.scanEnhance?.threshold || 0,
      });
    }

    const jpgUrl = canvas.toDataURL('image/jpeg', Math.min(0.95, Math.max(0.25, options.jpegQuality)));
    const img = await outDoc.embedJpg(dataUrlToUint8Array(jpgUrl));
    const newPage = outDoc.addPage([ptViewport.width, ptViewport.height]);
    newPage.drawImage(img, {
      x: 0,
      y: 0,
      width: ptViewport.width,
      height: ptViewport.height,
    });
  }

  return outDoc.save({ useObjectStreams: true });
}

/** Page Organization Operations */
export async function reorderPdfPages(bytes: Uint8Array, newOrder: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const dst = await PDFDocument.create();
  const copied = await dst.copyPages(src, newOrder);
  copied.forEach((p) => dst.addPage(p));
  return dst.save();
}

export async function rotatePdfPages(
  bytes: Uint8Array,
  pageIndices: number[],
  deltaDeg: number
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const pages = pdf.getPages();
  for (const idx of pageIndices) {
    if (pages[idx]) {
      const current = pages[idx].getRotation().angle;
      pages[idx].setRotation(degrees((current + deltaDeg + 360) % 360));
    }
  }
  return pdf.save();
}

export async function deletePdfPages(bytes: Uint8Array, removeIndices: number[]): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const total = pdf.getPageCount();
  if (removeIndices.length >= total) {
    throw new Error('Belgedeki tüm sayfalar silinemez. En az bir sayfa kalmalıdır.');
  }
  const sortedDesc = [...new Set(removeIndices)].sort((a, b) => b - a);
  for (const idx of sortedDesc) {
    if (idx >= 0 && idx < pdf.getPageCount()) pdf.removePage(idx);
  }
  return pdf.save();
}

export async function duplicatePdfPage(bytes: Uint8Array, pageIndex: number): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const [clone] = await pdf.copyPages(pdf, [pageIndex]);
  pdf.insertPage(pageIndex + 1, clone);
  return pdf.save();
}

export async function insertBlankPdfPage(
  bytes: Uint8Array,
  afterIndex: number,
  widthPt = 595.28,
  heightPt = 841.89
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const insertPos = Math.max(0, Math.min(pdf.getPageCount(), afterIndex + 1));
  pdf.insertPage(insertPos, [widthPt, heightPt]);
  return pdf.save();
}

export async function extractPdfPages(bytes: Uint8Array, indices: number[]): Promise<Uint8Array> {
  const src = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const dst = await PDFDocument.create();
  const copied = await dst.copyPages(src, indices);
  copied.forEach((p) => dst.addPage(p));
  return dst.save();
}

export async function mergePdfSources(
  sources: Array<{ name: string; bytes: Uint8Array; type: 'pdf' | 'image'; pageRange?: string }>
): Promise<Uint8Array> {
  const out = await PDFDocument.create();
  for (const src of sources) {
    if (src.type === 'pdf') {
      const doc = await PDFDocument.load(src.bytes, { ignoreEncryption: true });
      const indices = parsePageRange(src.pageRange || '', doc.getPageCount());
      const copied = await out.copyPages(doc, indices);
      copied.forEach((p) => out.addPage(p));
    } else {
      const isJpg = /\.jpe?g$/i.test(src.name);
      const img = isJpg ? await out.embedJpg(src.bytes) : await out.embedPng(src.bytes);
      const maxW = 595.28;
      const maxH = 841.89;
      const ratio = Math.min(maxW / img.width, maxH / img.height, 1);
      const page = out.addPage([maxW, maxH]);
      const drawW = img.width * ratio;
      const drawH = img.height * ratio;
      page.drawImage(img, {
        x: (maxW - drawW) / 2,
        y: (maxH - drawH) / 2,
        width: drawW,
        height: drawH,
      });
    }
  }
  return out.save();
}

export async function createBlankPdf(options: {
  pageSize: 'A4' | 'Letter' | 'Legal' | 'A3';
  orientation: 'portrait' | 'landscape';
  pageCount: number;
  title?: string;
  author?: string;
}): Promise<Uint8Array> {
  const sizes = {
    A4: [595.28, 841.89],
    Letter: [612, 792],
    Legal: [612, 1008],
    A3: [841.89, 1190.55],
  };
  let [w, h] = sizes[options.pageSize];
  if (options.orientation === 'landscape') [w, h] = [h, w];
  const pdf = await PDFDocument.create();
  if (options.title) pdf.setTitle(options.title);
  if (options.author) pdf.setAuthor(options.author);
  pdf.setCreator('Folio');
  for (let i = 0; i < Math.max(1, Math.min(50, options.pageCount)); i++) {
    pdf.addPage([w, h]);
  }
  return pdf.save();
}

export async function createTextPdf(title: string, body: string, author?: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title || 'Document');
  if (author) pdf.setAuthor(author);
  pdf.setCreator('Folio');

  const combinedText = `${title}\n${body}`;
  const needsCjkCanvas = hasCjkText(combinedText);
  const unicodeFonts = needsCjkCanvas ? null : await loadUnicodeFonts(pdf);

  if (unicodeFonts && !needsCjkCanvas) {
    // True vector searchable Unicode PDF (Turkish, Latin Extended, Cyrillic, Symbols)
    const pageW = 595.28;
    const pageH = 841.89;
    const marginX = 48;
    const contentW = pageW - marginX * 2;
    const bodySize = 11;
    const lineHeight = 16.5;

    const wrappedLines = wrapTextForWidth(body, contentW, (sample) =>
      unicodeFonts.regular.widthOfTextAtSize(sample, bodySize)
    );

    let page = pdf.addPage([pageW, pageH]);
    let y = pageH - 56;

    if (title.trim()) {
      const titleLines = wrapTextForWidth(title.trim(), contentW, (s) =>
        unicodeFonts.bold.widthOfTextAtSize(s, 20)
      );
      for (const tl of titleLines) {
        page.drawText(tl, {
          x: marginX,
          y,
          size: 20,
          font: unicodeFonts.bold,
          color: rgb(0.08, 0.09, 0.1),
        });
        y -= 26;
      }
      page.drawLine({
        start: { x: marginX, y: y + 8 },
        end: { x: pageW - marginX, y: y + 8 },
        thickness: 0.9,
        color: rgb(0.89, 0.9, 0.92),
      });
      y -= 18;
    }

    for (const line of wrappedLines) {
      if (y < 52) {
        page = pdf.addPage([pageW, pageH]);
        y = pageH - 56;
      }
      if (line) {
        page.drawText(line, {
          x: marginX,
          y,
          size: bodySize,
          font: unicodeFonts.regular,
          color: rgb(0.16, 0.18, 0.22),
        });
      }
      y -= lineHeight;
    }

    return pdf.save();
  }

  // High-DPI canvas fallback for CJK scripts (zh, ja) or if font fetch fails
  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d')!;
  const bodyFontSpec = '400 24px "Noto Sans CJK SC", "Noto Sans CJK JP", "PingFang SC", "Hiragino Sans", "DM Sans", sans-serif';
  mctx.font = bodyFontSpec;
  const wrappedLines = wrapTextForWidth(body, 998, (s) => mctx.measureText(s).width);

  const linesPerPage = 40;
  const pageChunks: string[][] = [];
  for (let i = 0; i < wrappedLines.length; i += linesPerPage) {
    pageChunks.push(wrappedLines.slice(i, i + linesPerPage));
  }
  if (pageChunks.length === 0) pageChunks.push(['']);

  const fallbackFont = needsCjkCanvas ? null : await pdf.embedFont(StandardFonts.Helvetica);

  for (let p = 0; p < pageChunks.length; p++) {
    const page = pdf.addPage([595.28, 841.89]);
    const canvas = document.createElement('canvas');
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let y = 110;
    if (p === 0 && title.trim()) {
      ctx.fillStyle = '#14161A';
      ctx.font = '700 42px "Noto Sans CJK SC", "Noto Sans CJK JP", "PingFang SC", "Hiragino Sans", "Plus Jakarta Sans", sans-serif';
      ctx.fillText(title, 96, y, 998);
      y += 38;
      ctx.strokeStyle = '#E4E6EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(96, y);
      ctx.lineTo(1094, y);
      ctx.stroke();
      y += 54;
    }

    ctx.fillStyle = '#2A2E37';
    ctx.font = bodyFontSpec;
    for (const line of pageChunks[p]) {
      ctx.fillText(line, 96, y, 998);
      y += 35;
    }

    const jpg = canvas.toDataURL('image/jpeg', 0.92);
    const img = await pdf.embedJpg(dataUrlToUint8Array(jpg));
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });

    if (fallbackFont) {
      const searchable = [p === 0 ? title : '', ...pageChunks[p]].join(' ');
      page.drawText(toWinAnsiSafe(searchable).slice(0, 1200), {
        x: 48,
        y: 20,
        size: 6,
        font: fallbackFont,
        opacity: 0,
      });
    }
  }

  return pdf.save();
}

export async function renderPageToImageDataUrl(
  bytes: Uint8Array,
  pageIndex: number,
  format: 'png' | 'jpeg',
  scale = 2
): Promise<string> {
  const pdf = await openPdfJsDocument(bytes);
  const page = await pdf.getPage(pageIndex + 1);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, canvasContext: ctx, viewport }).promise;
  return format === 'jpeg' ? canvas.toDataURL('image/jpeg', 0.92) : canvas.toDataURL('image/png');
}

export function exportDocumentAsText(doc: PdfTabDocument): string {
  return doc.pages
    .map((p) => `--- Sayfa ${p.index + 1} ---\n${p.text}`)
    .join('\n\n');
}

export function exportDocumentAsMarkdown(doc: PdfTabDocument): string {
  return `# ${doc.metadata.title || doc.name}\n\n${doc.pages
    .map((p) => `## Sayfa ${p.index + 1}\n\n${p.text}`)
    .join('\n\n---\n\n')}`;
}

export function exportDocumentAsHtml(doc: PdfTabDocument): string {
  const escape = (s: string) =>
    s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const sections = doc.pages
    .map(
      (p) =>
        `<section style="margin-bottom:32px;padding-bottom:24px;border-bottom:1px solid #e5e7eb;"><h2>Sayfa ${p.index + 1}</h2><pre style="white-space:pre-wrap;font-family:system-ui,sans-serif;line-height:1.6;">${escape(p.text)}</pre></section>`
    )
    .join('\n');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${escape(doc.metadata.title || doc.name)}</title></head><body style="max-width:780px;margin:40px auto;padding:0 24px;font-family:system-ui,sans-serif;color:#14161a;"><h1>${escape(doc.metadata.title || doc.name)}</h1>${sections}</body></html>`;
}

export function exportDocumentAsJson(doc: PdfTabDocument): string {
  return JSON.stringify(
    {
      name: doc.name,
      pageCount: doc.pageCount,
      metadata: doc.metadata,
      bookmarks: doc.bookmarks,
      annotations: doc.annotations.map((a) => ({
        page: a.pageIndex + 1,
        kind: a.kind,
        text: a.text || a.stampLabel,
        author: a.author,
        createdAt: a.createdAt,
      })),
      formFields: doc.formFields.map((f) => ({
        page: f.pageIndex + 1,
        name: f.name,
        type: f.type,
        value: f.type === 'checkbox' || f.type === 'radio' ? f.checked : f.value,
      })),
      pages: doc.pages.map((p) => ({ page: p.index + 1, text: p.text })),
    },
    null,
    2
  );
}
