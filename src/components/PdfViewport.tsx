import React, { useEffect, useRef, useState } from 'react';
import type * as pdfjsLib from 'pdfjs-dist';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Columns2,
  ExternalLink,
  FileText,
  Maximize2,
  MessageSquare,
  Minus,
  Plus,
  Rows3,
  Trash2,
  X,
} from 'lucide-react';
import type {
  ActiveTool,
  DrawPoint,
  FormField,
  PageViewMode,
  PdfAnnotation,
  PdfTabDocument,
  SavedSignature,
  SearchResult,
} from '../types/pdf';
import { renderPageToCanvas } from '../utils/pdfEngine';
import {
  MM_TO_PT,
  computeMeasurement,
  formatBatesNumber,
  parsePageRange,
  replaceDynamicTokens,
} from '../utils/pdfMath';
import { applySpellFix, findSpellIssues } from '../utils/spellCheck';
import { useI18n } from '../i18n';
import { useExtraI18n } from '../i18n/extra';
import { usePanelI18n } from '../i18n/panel';

interface PdfViewportProps {
  doc: PdfTabDocument;
  pdfJsDoc: pdfjsLib.PDFDocumentProxy | null;
  activeTool: ActiveTool;
  toolColor: string;
  toolStrokeWidth: number;
  toolFontSize: number;
  activeStampLabel: string;
  activeSignature: SavedSignature | null;
  formMode: 'edit' | 'fill';
  zoom: number;
  viewMode: PageViewMode;
  currentPage: number;
  selectedAnnotId: string | null;
  selectedFieldId: string | null;
  onSelectAnnot: (id: string | null) => void;
  onSelectField: (id: string | null) => void;
  onVisiblePageChange: (pageIndex: number) => void;
  onAddAnnotation: (annot: PdfAnnotation) => void;
  onUpdateAnnotation: (id: string, patch: Partial<PdfAnnotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onAddFormField: (field: FormField) => void;
  onUpdateFormField: (id: string, patch: Partial<FormField>) => void;
  onDeleteFormField: (id: string) => void;
  onJumpPage: (pageIndex: number) => void;
  authorName: string;
  searchOpen: boolean;
  searchQuery: string;
  searchResults: SearchResult[];
  activeSearchIdx: number;
  onSearchQueryChange: (q: string) => void;
  onStepSearch: (delta: number) => void;
  onCloseSearch: () => void;
  measureUnit: 'mm' | 'cm' | 'in' | 'pt';
  onViewportWidthMeasured?: (widthPx: number) => void;
  onZoomChange: (zoom: number) => void;
  onFitWidth: () => void;
  onChangeViewMode: (mode: PageViewMode) => void;
  spellCheckEnabled: boolean;
}

interface DragDraft {
  pageIndex: number;
  startX: number;
  startY: number;
  currX: number;
  currY: number;
  points: DrawPoint[];
}

interface MoveDraft {
  kind: 'annot' | 'field';
  id: string;
  pageIndex: number;
  startClientX: number;
  startClientY: number;
  origX: number;
  origY: number;
  sheetW: number;
  sheetH: number;
}

function PdfPageSheet({
  doc,
  pdfJsDoc,
  pageIndex,
  zoom,
  activeTool,
  toolColor,
  toolStrokeWidth,
  toolFontSize,
  activeStampLabel,
  activeSignature,
  formMode,
  selectedAnnotId,
  selectedFieldId,
  onSelectAnnot,
  onSelectField,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
  onAddFormField,
  onUpdateFormField,
  onDeleteFormField,
  onJumpPage,
  authorName,
  searchMatchesOnPage,
  measureUnit,
  spellCheckEnabled,
  sheetRef,
}: {
  doc: PdfTabDocument;
  pdfJsDoc: pdfjsLib.PDFDocumentProxy | null;
  pageIndex: number;
  zoom: number;
  activeTool: ActiveTool;
  toolColor: string;
  toolStrokeWidth: number;
  toolFontSize: number;
  activeStampLabel: string;
  activeSignature: SavedSignature | null;
  formMode: 'edit' | 'fill';
  selectedAnnotId: string | null;
  selectedFieldId: string | null;
  onSelectAnnot: (id: string | null) => void;
  onSelectField: (id: string | null) => void;
  onAddAnnotation: (annot: PdfAnnotation) => void;
  onUpdateAnnotation: (id: string, patch: Partial<PdfAnnotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onAddFormField: (field: FormField) => void;
  onUpdateFormField: (id: string, patch: Partial<FormField>) => void;
  onDeleteFormField: (id: string) => void;
  onJumpPage: (pageIndex: number) => void;
  authorName: string;
  searchMatchesOnPage: number;
  measureUnit: 'mm' | 'cm' | 'in' | 'pt';
  spellCheckEnabled: boolean;
  sheetRef: (el: HTMLDivElement | null) => void;
}) {
  const { lang, bcp47 } = useI18n();
  const { tp } = usePanelI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const [pageSize, setPageSize] = useState<{ w: number; h: number }>({
    w: Math.round((doc.pages[pageIndex]?.widthPt || 595) * zoom),
    h: Math.round((doc.pages[pageIndex]?.heightPt || 842) * zoom),
  });
  const [dragDraft, setDragDraft] = useState<DragDraft | null>(null);
  const [moveDraft, setMoveDraft] = useState<MoveDraft | null>(null);
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!pdfJsDoc || !canvasRef.current) return;
    renderPageToCanvas(pdfJsDoc, pageIndex, canvasRef.current, zoom, doc.scanEnhance)
      .then((dim) => {
        if (active) setPageSize({ w: dim.width, h: dim.height });
      })
      .catch(() => {
        // ignore cancelled render
      });
    return () => {
      active = false;
    };
  }, [pdfJsDoc, pageIndex, zoom, doc.scanEnhance, doc.bytes]);

  const pageMeta = doc.pages[pageIndex] || { widthPt: 595.28, heightPt: 841.89 };
  const pageAnnots = doc.annotations.filter((a) => a.pageIndex === pageIndex);
  const pageFields = doc.formFields.filter((f) => f.pageIndex === pageIndex);

  const wmTargets = new Set(parsePageRange(doc.watermark.pageRange, doc.pageCount));
  const hfTargets = new Set(parsePageRange(doc.headerFooter.pageRange, doc.pageCount));
  const showWatermark = doc.watermark.enabled && doc.watermark.text.trim() && wmTargets.has(pageIndex);
  const showHf = doc.headerFooter.enabled && hfTargets.has(pageIndex);
  const hfCtx = { page: pageIndex + 1, total: doc.pageCount, fileName: doc.name };

  const getNormCoords = (clientX: number, clientY: number) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // Ignore clicks starting inside interactive overlays when not drawing
    const target = e.target as HTMLElement;
    if (target.closest('[data-overlay-item="true"]')) return;

    const pt = getNormCoords(e.clientX, e.clientY);
    onSelectAnnot(null);
    onSelectField(null);

    if (activeTool === 'select' || activeTool === 'hand') return;

    const now = new Date().toISOString();
    const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    // Single-click placement tools
    if (activeTool === 'text' || activeTool === 'fill-text') {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: 'text',
        x: pt.x,
        y: pt.y,
        width: 0.28,
        height: 0.06,
        text: activeTool === 'fill-text' ? tp('fsText') : tp('vpPageTextBox'),
        color: toolColor === '#F59E0B' ? '#14161A' : toolColor,
        fontSize: toolFontSize,
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      return;
    }

    if (activeTool === 'fill-date') {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: 'text',
        x: pt.x,
        y: pt.y,
        width: 0.2,
        height: 0.045,
        text: new Date().toLocaleDateString(bcp47),
        color: '#14161A',
        fontSize: 12,
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      return;
    }

    if (activeTool === 'fill-check' || activeTool === 'fill-cross' || activeTool === 'fill-dot') {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: activeTool,
        x: pt.x,
        y: pt.y,
        width: 0.04,
        height: 0.03,
        color: '#14161A',
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      return;
    }

    if (activeTool === 'note') {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: 'note',
        x: pt.x,
        y: pt.y,
        width: 0.04,
        height: 0.04,
        text: tp('vpNoteContent'),
        color: '#D97706',
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      setOpenNoteId(id);
      return;
    }

    if (activeTool === 'stamp') {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: 'stamp',
        x: Math.max(0.02, pt.x - 0.11),
        y: Math.max(0.02, pt.y - 0.03),
        width: 0.22,
        height: 0.068,
        stampLabel: activeStampLabel || tp('stampApproved'),
        stampSubtext: new Date().toLocaleDateString(bcp47),
        color:
          activeStampLabel === tp('stampApproved') || activeStampLabel === 'ONAYLANDI'
            ? '#16A34A'
            : activeStampLabel === tp('stampDraft') || activeStampLabel === 'TASLAK'
              ? '#2563EB'
              : '#C8282B',
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      return;
    }

    if (activeTool === 'signature' && activeSignature) {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: 'signature',
        x: Math.max(0.02, pt.x - 0.12),
        y: Math.max(0.02, pt.y - 0.045),
        width: 0.24,
        height: 0.085,
        color: '#14161A',
        imageDataUrl: activeSignature.dataUrl,
        signerName: activeSignature.label,
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      return;
    }

    if (activeTool === 'link') {
      const id = uid();
      onAddAnnotation({
        id,
        pageIndex,
        kind: 'link',
        x: pt.x,
        y: pt.y,
        width: 0.24,
        height: 0.045,
        color: '#2563EB',
        linkUrl: 'https://',
        text: tp('vpLinkArea'),
        author: authorName,
        createdAt: now,
      });
      onSelectAnnot(id);
      return;
    }

    if (activeTool.startsWith('form-')) {
      const fType = activeTool.replace('form-', '') as FormField['type'];
      const id = `fld-${uid()}`;
      onAddFormField({
        id,
        pageIndex,
        type: fType,
        name: `${fType}_${pageFields.length + 1}`,
        label:
          fType === 'checkbox'
            ? tp('formCheckbox')
            : fType === 'radio'
              ? tp('vpRadioOpt')
              : fType === 'dropdown'
                ? tp('vpListOpt')
                : fType === 'signature'
                  ? tp('vpSigField')
                  : tp('formText'),
        x: pt.x,
        y: pt.y,
        width: fType === 'checkbox' || fType === 'radio' ? 0.036 : fType === 'signature' ? 0.26 : 0.24,
        height: fType === 'checkbox' || fType === 'radio' ? 0.026 : fType === 'signature' ? 0.075 : 0.042,
        value: '',
        checked: false,
        options: fType === 'dropdown' ? [tp('vpOptA'), tp('vpOptB'), tp('vpOptC')] : undefined,
        fontSize: 10,
      });
      onSelectField(id);
      return;
    }

    // Drag-to-draw tools
    overlayRef.current?.setPointerCapture(e.pointerId);
    setDragDraft({
      pageIndex,
      startX: pt.x,
      startY: pt.y,
      currX: pt.x,
      currY: pt.y,
      points: [pt],
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (moveDraft) {
      const dx = (e.clientX - moveDraft.startClientX) / moveDraft.sheetW;
      const dy = (e.clientY - moveDraft.startClientY) / moveDraft.sheetH;
      const nx = Math.min(0.95, Math.max(0, moveDraft.origX + dx));
      const ny = Math.min(0.95, Math.max(0, moveDraft.origY + dy));
      if (moveDraft.kind === 'annot') onUpdateAnnotation(moveDraft.id, { x: nx, y: ny });
      else onUpdateFormField(moveDraft.id, { x: nx, y: ny });
      return;
    }

    if (!dragDraft) return;
    const pt = getNormCoords(e.clientX, e.clientY);
    setDragDraft((prev) =>
      prev
        ? {
            ...prev,
            currX: pt.x,
            currY: pt.y,
            points: activeTool === 'draw' ? [...prev.points, pt] : [prev.points[0], pt],
          }
        : null
    );
  };

  const handlePointerUp = () => {
    if (moveDraft) {
      setMoveDraft(null);
      return;
    }
    if (!dragDraft) return;

    const minX = Math.min(dragDraft.startX, dragDraft.currX);
    const minY = Math.min(dragDraft.startY, dragDraft.currY);
    const w = Math.abs(dragDraft.currX - dragDraft.startX);
    const h = Math.abs(dragDraft.currY - dragDraft.startY);
    const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (activeTool === 'draw' && dragDraft.points.length >= 2) {
      onAddAnnotation({
        id: uid,
        pageIndex,
        kind: 'draw',
        x: minX,
        y: minY,
        width: Math.max(0.01, w),
        height: Math.max(0.01, h),
        points: dragDraft.points,
        color: toolColor,
        strokeWidth: toolStrokeWidth,
        author: authorName,
        createdAt: new Date().toISOString(),
      });
    } else if ((activeTool === 'line' || activeTool === 'arrow' || activeTool === 'measure') && Math.hypot(w, h) > 0.015) {
      onAddAnnotation({
        id: uid,
        pageIndex,
        kind: activeTool,
        x: minX,
        y: minY,
        width: Math.max(0.01, w),
        height: Math.max(0.01, h),
        points: [
          { x: dragDraft.startX, y: dragDraft.startY },
          { x: dragDraft.currX, y: dragDraft.currY },
        ],
        color: activeTool === 'measure' ? '#C8282B' : toolColor,
        strokeWidth: toolStrokeWidth,
        measureUnit: activeTool === 'measure' ? measureUnit : undefined,
        author: authorName,
        createdAt: new Date().toISOString(),
      });
    } else if (
      (activeTool === 'highlight' ||
        activeTool === 'underline' ||
        activeTool === 'strikeout' ||
        activeTool === 'rect' ||
        activeTool === 'ellipse' ||
        activeTool === 'redact') &&
      (w > 0.012 || h > 0.008)
    ) {
      onAddAnnotation({
        id: uid,
        pageIndex,
        kind: activeTool,
        x: minX,
        y: minY,
        width: Math.max(0.02, w),
        height: Math.max(0.014, h),
        color:
          activeTool === 'highlight'
            ? toolColor === '#14161A'
              ? '#FACC15'
              : toolColor
            : activeTool === 'redact'
              ? '#000000'
              : toolColor,
        opacity: activeTool === 'highlight' ? 0.34 : 1,
        strokeWidth: toolStrokeWidth,
        redactionApplied: false,
        author: authorName,
        createdAt: new Date().toISOString(),
      });
      onSelectAnnot(uid);
    }

    setDragDraft(null);
  };

  const startMove = (e: React.PointerEvent, kind: 'annot' | 'field', id: string, origX: number, origY: number) => {
    if (activeTool !== 'select' && !activeTool.startsWith('form-')) return;
    if (kind === 'field' && formMode === 'fill') return;
    e.stopPropagation();
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect) return;
    setMoveDraft({
      kind,
      id,
      pageIndex,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX,
      origY,
      sheetW: rect.width,
      sheetH: rect.height,
    });
    if (kind === 'annot') onSelectAnnot(id);
    else onSelectField(id);
  };

  const cropTopPct = ((doc.crop.topMm * MM_TO_PT) / pageMeta.heightPt) * 100;
  const cropRightPct = ((doc.crop.rightMm * MM_TO_PT) / pageMeta.widthPt) * 100;
  const cropBottomPct = ((doc.crop.bottomMm * MM_TO_PT) / pageMeta.heightPt) * 100;
  const cropLeftPct = ((doc.crop.leftMm * MM_TO_PT) / pageMeta.widthPt) * 100;
  const hasCrop = cropTopPct > 0 || cropRightPct > 0 || cropBottomPct > 0 || cropLeftPct > 0;

  const cursorClass =
    activeTool === 'hand'
      ? 'cursor-grab'
      : activeTool === 'select'
        ? 'cursor-default'
        : 'cursor-crosshair';

  return (
    <div
      ref={sheetRef}
      data-page-index={pageIndex}
      className="pdf-page-sheet relative mx-auto bg-white shadow-[0_8px_28px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.48)] ring-1 ring-black/6 dark:ring-white/10 select-none overflow-hidden"
      style={{
        width: pageSize.w,
        height: pageSize.h,
        transform: doc.scanEnhance.deskewDeg ? `rotate(${doc.scanEnhance.deskewDeg}deg)` : undefined,
      }}
    >
      {/* Underlying PDF rendered canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Background tint preview */}
      {doc.background.enabled && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none mix-blend-multiply"
          style={{
            backgroundColor: doc.background.color,
            opacity: doc.background.opacity * 0.25,
          }}
        />
      )}

      {/* Search hit badge on page */}
      {searchMatchesOnPage > 0 && (
        <div className="absolute top-2 right-2 z-30 px-2 py-0.5 text-[11px] font-mono tabular-nums font-semibold bg-[#FACC15] text-[#14161A] rounded pointer-events-none shadow-xs">
          {tp('vpMatches', { n: searchMatchesOnPage })}
        </div>
      )}

      {/* Crop guide overlay */}
      {hasCrop && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20"
          style={{
            boxShadow: 'inset 0 0 0 1px #C8282B',
            top: `${cropTopPct}%`,
            right: `${cropRightPct}%`,
            bottom: `${cropBottomPct}%`,
            left: `${cropLeftPct}%`,
            border: '1.5px dashed #C8282B',
          }}
        />
      )}

      {/* Watermark live preview */}
      {showWatermark && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none overflow-hidden z-10 flex items-center justify-center"
        >
          {doc.watermark.position === 'tile' ? (
            <div className="grid grid-cols-3 gap-16 w-[140%] h-[140%] place-items-center">
              {Array.from({ length: 9 }).map((_, idx) => (
                <span
                  key={idx}
                  className="font-display font-bold whitespace-nowrap"
                  style={{
                    color: doc.watermark.color,
                    opacity: doc.watermark.opacity,
                    fontSize: Math.max(12, doc.watermark.fontSize * zoom * 0.65),
                    transform: `rotate(${doc.watermark.rotation}deg)`,
                  }}
                >
                  {doc.watermark.text}
                </span>
              ))}
            </div>
          ) : (
            <span
              className="font-display font-bold whitespace-nowrap"
              style={{
                color: doc.watermark.color,
                opacity: doc.watermark.opacity,
                fontSize: Math.max(16, doc.watermark.fontSize * zoom),
                transform: `rotate(${doc.watermark.rotation}deg) ${
                  doc.watermark.position === 'top'
                    ? 'translateY(-240%)'
                    : doc.watermark.position === 'bottom'
                      ? 'translateY(240%)'
                      : ''
                }`,
              }}
            >
              {doc.watermark.text}
            </span>
          )}
        </div>
      )}

      {/* Header & Footer live preview */}
      {showHf && (
        <>
          <div
            aria-hidden="true"
            className="absolute left-6 right-6 flex justify-between pointer-events-none z-10"
            style={{
              top: Math.max(8, (doc.headerFooter.marginPt || 24) * zoom * 0.6),
              fontSize: Math.max(8, doc.headerFooter.fontSize * zoom),
              color: doc.headerFooter.color,
            }}
          >
            <span>{replaceDynamicTokens(doc.headerFooter.headerLeft, hfCtx)}</span>
            <span>{replaceDynamicTokens(doc.headerFooter.headerCenter, hfCtx)}</span>
            <span>{replaceDynamicTokens(doc.headerFooter.headerRight, hfCtx)}</span>
          </div>
          <div
            aria-hidden="true"
            className="absolute left-6 right-6 flex justify-between pointer-events-none z-10"
            style={{
              bottom: Math.max(8, (doc.headerFooter.marginPt || 24) * zoom * 0.6),
              fontSize: Math.max(8, doc.headerFooter.fontSize * zoom),
              color: doc.headerFooter.color,
            }}
          >
            <span>{replaceDynamicTokens(doc.headerFooter.footerLeft, hfCtx)}</span>
            <span>{replaceDynamicTokens(doc.headerFooter.footerCenter, hfCtx)}</span>
            <span>{replaceDynamicTokens(doc.headerFooter.footerRight, hfCtx)}</span>
          </div>
        </>
      )}

      {/* Bates Number preview */}
      {doc.bates.enabled && (
        <div
          aria-hidden="true"
          className={`absolute pointer-events-none z-10 font-mono font-semibold tabular-nums ${
            doc.bates.position.startsWith('top') ? 'top-3' : 'bottom-3'
          } ${doc.bates.position.endsWith('right') ? 'right-4' : 'left-4'}`}
          style={{
            fontSize: Math.max(8, doc.bates.fontSize * zoom),
            color: doc.bates.color,
          }}
        >
          {formatBatesNumber(doc.bates, pageIndex)}
        </div>
      )}

      {/* Interactive Annotation / Form Layer */}
      <div
        ref={overlayRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className={`absolute inset-0 z-20 ${cursorClass}`}
      >
        {/* SVG vector layer for draw strokes, lines, arrows, measures */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          {pageAnnots.map((a) => {
            if (a.kind === 'draw' && a.points && a.points.length >= 2) {
              const d = a.points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 100} ${p.y * 100}`).join(' ');
              return (
                <path
                  key={a.id}
                  d={d}
                  fill="none"
                  stroke={a.color}
                  strokeWidth={Math.max(0.25, (a.strokeWidth || 2) * 0.16)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            }
            if ((a.kind === 'line' || a.kind === 'arrow' || a.kind === 'measure') && a.points && a.points.length >= 2) {
              const p1 = a.points[0];
              const p2 = a.points[a.points.length - 1];
              return (
                <g key={a.id}>
                  <line
                    x1={p1.x * 100}
                    y1={p1.y * 100}
                    x2={p2.x * 100}
                    y2={p2.y * 100}
                    stroke={a.color}
                    strokeWidth={Math.max(0.25, (a.strokeWidth || 2) * 0.16)}
                    strokeDasharray={a.kind === 'measure' ? '1.2 0.8' : undefined}
                  />
                  {a.kind === 'arrow' && (
                    <circle cx={p2.x * 100} cy={p2.y * 100} r={0.9} fill={a.color} />
                  )}
                  {a.kind === 'measure' && (
                    <>
                      <circle cx={p1.x * 100} cy={p1.y * 100} r={0.7} fill="#C8282B" />
                      <circle cx={p2.x * 100} cy={p2.y * 100} r={0.7} fill="#C8282B" />
                    </>
                  )}
                </g>
              );
            }
            return null;
          })}

          {/* Live drawing draft */}
          {dragDraft && activeTool === 'draw' && dragDraft.points.length >= 2 && (
            <path
              d={dragDraft.points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 100} ${p.y * 100}`).join(' ')}
              fill="none"
              stroke={toolColor}
              strokeWidth={Math.max(0.25, toolStrokeWidth * 0.16)}
              strokeLinecap="round"
            />
          )}
          {dragDraft && (activeTool === 'line' || activeTool === 'arrow' || activeTool === 'measure') && (
            <line
              x1={dragDraft.startX * 100}
              y1={dragDraft.startY * 100}
              x2={dragDraft.currX * 100}
              y2={dragDraft.currY * 100}
              stroke={activeTool === 'measure' ? '#C8282B' : toolColor}
              strokeWidth={0.35}
              strokeDasharray={activeTool === 'measure' ? '1.2 0.8' : undefined}
            />
          )}
        </svg>

        {/* Measurement readouts */}
        {pageAnnots
          .filter((a) => a.kind === 'measure' && a.points && a.points.length >= 2)
          .map((a) => {
            const p1 = a.points![0];
            const p2 = a.points![1];
            const { display } = computeMeasurement(
              p1,
              p2,
              pageMeta.widthPt,
              pageMeta.heightPt,
              a.measureUnit || measureUnit
            );
            return (
              <div
                key={`lbl-${a.id}`}
                data-overlay-item="true"
                onClick={() => onSelectAnnot(a.id)}
                className="absolute px-1.5 py-0.5 text-[10px] font-mono font-semibold tabular-nums bg-[#C8282B] text-white rounded shadow-xs flex items-center gap-1"
                style={{
                  left: `${((p1.x + p2.x) / 2) * 100}%`,
                  top: `${((p1.y + p2.y) / 2) * 100}%`,
                  transform: 'translate(-50%, -120%)',
                }}
              >
                {display}
                {selectedAnnotId === a.id && (
                  <button
                    type="button"
                    aria-label={tp('vpDeleteMeasure')}
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onDeleteAnnotation(a.id);
                    }}
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            );
          })}

        {/* Drag-box preview */}
        {dragDraft &&
          activeTool !== 'draw' &&
          activeTool !== 'line' &&
          activeTool !== 'arrow' &&
          activeTool !== 'measure' && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: `${Math.min(dragDraft.startX, dragDraft.currX) * 100}%`,
                top: `${Math.min(dragDraft.startY, dragDraft.currY) * 100}%`,
                width: `${Math.abs(dragDraft.currX - dragDraft.startX) * 100}%`,
                height: `${Math.abs(dragDraft.currY - dragDraft.startY) * 100}%`,
                backgroundColor:
                  activeTool === 'highlight'
                    ? `${toolColor === '#14161A' ? '#FACC15' : toolColor}55`
                    : activeTool === 'redact'
                      ? 'rgba(0,0,0,0.65)'
                      : 'transparent',
                border:
                  activeTool === 'redact'
                    ? '1.5px dashed #C8282B'
                    : activeTool === 'rect' || activeTool === 'ellipse'
                      ? `2px solid ${toolColor}`
                      : '1px dashed #2563EB',
                borderRadius: activeTool === 'ellipse' ? '9999px' : '2px',
              }}
            />
          )}

        {/* HTML overlay items for annotations */}
        {pageAnnots.map((a) => {
          const selected = selectedAnnotId === a.id;
          const baseStyle: React.CSSProperties = {
            left: `${a.x * 100}%`,
            top: `${a.y * 100}%`,
            width: `${a.width * 100}%`,
            height: `${a.height * 100}%`,
          };

          if (a.kind === 'draw' || a.kind === 'line' || a.kind === 'arrow' || a.kind === 'measure') {
            return null;
          }

          if (a.kind === 'highlight') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute mix-blend-multiply rounded-[2px] ${
                  selected ? 'ring-2 ring-[#C8282B]' : ''
                }`}
                style={{
                  ...baseStyle,
                  backgroundColor: a.color,
                  opacity: a.opacity ?? 0.34,
                }}
              />
            );
          }

          if (a.kind === 'underline' || a.kind === 'strikeout') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute flex ${
                  a.kind === 'underline' ? 'items-end' : 'items-center'
                } ${selected ? 'ring-1 ring-[#C8282B]' : ''}`}
                style={baseStyle}
              >
                <div
                  className="w-full"
                  style={{
                    height: Math.max(2, a.strokeWidth || 2),
                    backgroundColor: a.color,
                  }}
                />
              </div>
            );
          }

          if (a.kind === 'redact') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute flex items-center justify-center ${
                  a.redactionApplied
                    ? 'bg-black'
                    : 'bg-black/75 border-2 border-dashed border-[#E04346]'
                } ${selected ? 'ring-2 ring-[#C8282B] ring-offset-1' : ''}`}
                style={baseStyle}
              >
                {!a.redactionApplied && (
                  <span className="text-[9px] font-mono text-white/90 px-1 truncate">
                    {tp('vpRedactedBadge')}
                  </span>
                )}
              </div>
            );
          }

          if (a.kind === 'rect' || a.kind === 'ellipse') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute ${selected ? 'ring-2 ring-[#2563EB] ring-offset-1' : ''}`}
                style={{
                  ...baseStyle,
                  border: `${a.strokeWidth || 2}px solid ${a.color}`,
                  borderRadius: a.kind === 'ellipse' ? '9999px' : '2px',
                  backgroundColor:
                    a.fillColor && a.fillColor !== 'transparent' ? `${a.fillColor}33` : 'transparent',
                }}
              />
            );
          }

          if (a.kind === 'text') {
            const textIssues =
              spellCheckEnabled && selected && lang === 'tr' ? findSpellIssues(a.text || '') : [];
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute p-1 rounded ${
                  selected ? 'ring-1 ring-[#C8282B] bg-white/85' : 'hover:ring-1 hover:ring-[#CBD5E1]'
                }`}
                style={{
                  left: `${a.x * 100}%`,
                  top: `${a.y * 100}%`,
                  minWidth: `${Math.max(12, a.width * 100)}%`,
                }}
              >
                <textarea
                  value={a.text || ''}
                  lang={bcp47}
                  spellCheck={spellCheckEnabled}
                  onChange={(e) => onUpdateAnnotation(a.id, { text: e.target.value })}
                  rows={Math.max(1, (a.text || '').split('\n').length)}
                  aria-label={tp('vpPageTextBox')}
                  className="w-full bg-transparent resize-none outline-none leading-snug"
                  style={{
                    color: a.color,
                    fontSize: Math.max(10, (a.fontSize || 13) * zoom),
                    fontWeight: a.bold ? 700 : 500,
                    fontStyle: a.italic ? 'italic' : 'normal',
                  }}
                />
                {textIssues.length > 0 && (
                  <div className="mt-1 flex flex-wrap gap-1 pt-1 border-t border-[#FECACA] bg-white/95 rounded-b px-0.5">
                    {textIssues.slice(0, 3).map((issue) => (
                      <button
                        key={issue.id}
                        type="button"
                        title={issue.reason}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onUpdateAnnotation(a.id, {
                            text: applySpellFix(a.text || '', issue),
                          });
                        }}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-[#C8282B] hover:bg-[#FEE2E2]"
                      >
                        <span className="line-through mr-1">{issue.wrong}</span>→{' '}
                        <span className="font-semibold text-[#14161A]">{issue.suggestion}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          if (a.kind === 'note') {
            const isOpen = openNoteId === a.id || selected;
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                className="absolute z-30"
                style={{ left: `${a.x * 100}%`, top: `${a.y * 100}%` }}
              >
                <button
                  type="button"
                  onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                  onClick={() => setOpenNoteId(openNoteId === a.id ? null : a.id)}
                  aria-label={tp('vpOpenNote')}
                  className="w-7 h-7 rounded-md bg-[#F59E0B] text-white shadow-md flex items-center justify-center hover:bg-[#D97706]"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                {isOpen && (
                  <div className="mt-1.5 w-56 bg-[#FFFBEB] dark:bg-[#232018] border border-[#FCD34D] dark:border-[#785A18] rounded-md shadow-lg p-2.5 text-[#14161A] dark:text-[#FEF3C7]">
                    <div className="flex items-center justify-between gap-2 mb-1.5 text-[11px] font-medium text-[#92400E] dark:text-[#FCD34D]">
                      <span className="truncate">{a.author || tp('rbNote')}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteAnnotation(a.id)}
                        aria-label={tp('sbDeleteAnnot')}
                        className="hover:text-[#C8282B]"
                      >
                        <Trash2 className="w-3 h-3" aria-hidden="true" />
                      </button>
                    </div>
                    <textarea
                      value={a.text || ''}
                      lang={bcp47}
                      spellCheck={spellCheckEnabled}
                      onChange={(e) => onUpdateAnnotation(a.id, { text: e.target.value })}
                      rows={3}
                      aria-label={tp('vpNoteContent')}
                      className="w-full text-[12px] bg-transparent outline-none resize-none leading-snug"
                    />
                  </div>
                )}
              </div>
            );
          }

          if (a.kind === 'stamp') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute flex flex-col items-center justify-center border-2 rounded px-2 py-1 font-display font-bold tracking-wider select-none ${
                  selected ? 'ring-2 ring-[#14161A] ring-offset-1' : ''
                }`}
                style={{
                  ...baseStyle,
                  borderColor: a.color,
                  color: a.color,
                  transform: 'rotate(-8deg)',
                  backgroundColor: 'rgba(255,255,255,0.68)',
                  fontSize: Math.max(9, 13 * zoom),
                }}
              >
                <span className="leading-none">{a.stampLabel}</span>
                {a.stampSubtext && (
                  <span className="font-mono text-[0.65em] font-medium mt-0.5 leading-none">
                    {a.stampSubtext}
                  </span>
                )}
              </div>
            );
          }

          if ((a.kind === 'image' || a.kind === 'signature') && a.imageDataUrl) {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute group ${
                  selected ? 'ring-2 ring-[#C8282B] ring-offset-1' : 'hover:ring-1 hover:ring-[#CBD5E1]'
                }`}
                style={baseStyle}
              >
                <img
                  src={a.imageDataUrl}
                  alt={a.kind === 'signature' ? tp('vpAltSig') : tp('vpAltImg')}
                  className="w-full h-full object-contain pointer-events-none"
                  draggable={false}
                />
                {selected && (
                  <button
                    type="button"
                    onClick={() => onDeleteAnnotation(a.id)}
                    aria-label={tp('vpDelete')}
                    className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#C8282B] text-white flex items-center justify-center shadow"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          }

          if (a.kind === 'link') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute flex items-center gap-1 px-1.5 text-[11px] bg-[#2563EB]/12 border border-[#2563EB]/50 rounded text-[#1D4ED8] ${
                  selected ? 'ring-2 ring-[#2563EB]' : ''
                }`}
                style={baseStyle}
              >
                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                {a.linkTargetPage ? (
                  <button
                    type="button"
                    onClick={() => onJumpPage((a.linkTargetPage || 1) - 1)}
                    className="truncate underline"
                  >
                    {tp('vpPageN', { n: a.linkTargetPage || 1 })}
                  </button>
                ) : (
                  <span className="truncate">{a.linkUrl || a.text || tp('vpLinkFallback')}</span>
                )}
              </div>
            );
          }

          if (a.kind === 'fill-check' || a.kind === 'fill-cross' || a.kind === 'fill-dot') {
            return (
              <div
                key={a.id}
                data-overlay-item="true"
                onPointerDown={(e) => startMove(e, 'annot', a.id, a.x, a.y)}
                className={`absolute flex items-center justify-center font-bold select-none ${
                  selected ? 'ring-1 ring-[#C8282B] rounded' : ''
                }`}
                style={{
                  left: `${a.x * 100}%`,
                  top: `${a.y * 100}%`,
                  fontSize: Math.max(12, 18 * zoom),
                  color: a.color,
                }}
              >
                {a.kind === 'fill-check' ? '✓' : a.kind === 'fill-cross' ? '✕' : '•'}
              </div>
            );
          }

          return null;
        })}

        {/* Interactive AcroForm fields */}
        {pageFields.map((f) => {
          const selected = selectedFieldId === f.id;
          return (
            <div
              key={f.id}
              data-overlay-item="true"
              onPointerDown={(e) => startMove(e, 'field', f.id, f.x, f.y)}
              className={`absolute ${
                formMode === 'edit'
                  ? selected
                    ? 'ring-2 ring-[#2563EB] bg-[#EFF6FF]/85'
                    : 'ring-1 ring-dashed ring-[#2563EB] bg-[#EFF6FF]/65'
                  : ''
              } rounded-[2px] flex items-center`}
              style={{
                left: `${f.x * 100}%`,
                top: `${f.y * 100}%`,
                width: `${f.width * 100}%`,
                height: `${f.height * 100}%`,
              }}
            >
              {f.type === 'text' && (
                <input
                  type="text"
                  lang={bcp47}
                  spellCheck={spellCheckEnabled}
                  value={f.value}
                  placeholder={f.placeholder || f.label}
                  readOnly={f.readOnly || formMode === 'edit'}
                  onChange={(e) => onUpdateFormField(f.id, { value: e.target.value })}
                  aria-label={f.label}
                  className="w-full h-full px-1.5 text-[11px] bg-white/90 text-[#14161A] border border-[#94A3B8] rounded-[2px] outline-none focus:border-[#2563EB]"
                />
              )}
              {f.type === 'checkbox' && (
                <input
                  type="checkbox"
                  checked={Boolean(f.checked)}
                  onChange={(e) => onUpdateFormField(f.id, { checked: e.target.checked })}
                  aria-label={f.label}
                  className="w-full h-full accent-[#C8282B] cursor-pointer"
                />
              )}
              {f.type === 'radio' && (
                <input
                  type="radio"
                  checked={Boolean(f.checked)}
                  onChange={() => onUpdateFormField(f.id, { checked: !f.checked })}
                  aria-label={f.label}
                  className="w-full h-full accent-[#C8282B] cursor-pointer"
                />
              )}
              {f.type === 'dropdown' && (
                <select
                  value={f.value}
                  onChange={(e) => onUpdateFormField(f.id, { value: e.target.value })}
                  aria-label={f.label}
                  className="w-full h-full px-1 text-[11px] bg-white/90 text-[#14161A] border border-[#94A3B8] rounded-[2px]"
                >
                  {(f.options || [tp('vpOptA'), tp('vpOptB')]).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
              {f.type === 'signature' && (
                <div className="w-full h-full border border-dashed border-[#C8282B] bg-[#FDF2F2]/80 text-[#C8282B] flex items-center justify-center text-[10px] font-medium px-1 truncate">
                  {f.label || tp('vpSigField')}
                </div>
              )}
              {formMode === 'edit' && selected && (
                <button
                  type="button"
                  onClick={() => onDeleteFormField(f.id)}
                  aria-label={tp('rpDeleteItem')}
                  className="absolute -top-2.5 -right-2.5 w-4.5 h-4.5 rounded-full bg-[#C8282B] text-white flex items-center justify-center"
                >
                  <X className="w-2.5 h-2.5" aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PdfViewport(props: PdfViewportProps) {
  const {
    doc,
    pdfJsDoc,
    viewMode,
    currentPage,
    onVisiblePageChange,
    searchOpen,
    searchQuery,
    searchResults,
    activeSearchIdx,
    onSearchQueryChange,
    onStepSearch,
    onCloseSearch,
    onViewportWidthMeasured,
    onZoomChange,
    onFitWidth,
    onChangeViewMode,
  } = props;

  const { te } = useExtraI18n();
  const { tp } = usePanelI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sheetRefs = useRef<Array<HTMLDivElement | null>>([]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!containerRef.current || !onViewportWidthMeasured) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        onViewportWidthMeasured(entry.contentRect.width);
      }
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [onViewportWidthMeasured]);

  // Track visible page on scroll in continuous mode
  useEffect(() => {
    if (viewMode !== 'continuous' || !containerRef.current) return;
    const el = containerRef.current;
    const onScroll = () => {
      const containerTop = el.getBoundingClientRect().top + 80;
      let closestIdx = 0;
      let bestDist = Infinity;
      sheetRefs.current.forEach((sheet, idx) => {
        if (!sheet) return;
        const dist = Math.abs(sheet.getBoundingClientRect().top - containerTop);
        if (dist < bestDist) {
          bestDist = dist;
          closestIdx = idx;
        }
      });
      if (closestIdx !== currentPage) onVisiblePageChange(closestIdx);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [viewMode, currentPage, onVisiblePageChange]);

  // Expose scroll jump helper via currentPage effect when single/two-page or explicit jump
  const scrollToPage = (pageIndex: number) => {
    const target = sheetRefs.current[pageIndex];
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    if (viewMode === 'continuous') {
      const target = sheetRefs.current[currentPage];
      if (!target || !containerRef.current) return;
      const rect = target.getBoundingClientRect();
      const cRect = containerRef.current.getBoundingClientRect();
      if (rect.bottom < cRect.top || rect.top > cRect.bottom) {
        scrollToPage(currentPage);
      }
    }
  }, [currentPage, viewMode]);

  const matchCountMap = new Map<number, number>();
  searchResults.forEach((r) => {
    matchCountMap.set(r.pageIndex, (matchCountMap.get(r.pageIndex) || 0) + 1);
  });

  const visibleIndices =
    viewMode === 'single'
      ? [currentPage]
      : viewMode === 'two-page'
        ? [currentPage, currentPage + 1].filter((i) => i < doc.pageCount)
        : Array.from({ length: doc.pageCount }, (_, i) => i);

  return (
    <div className="relative flex-1 min-w-0 h-full overflow-hidden flex flex-col bg-[#E9ECF0] dark:bg-[#0C0E12]">
      {/* Floating Find Bar (⌘F) */}
      {searchOpen && (
        <div className="absolute top-3 right-5 z-40 flex items-center gap-1.5 bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] shadow-lg rounded-md px-2.5 py-1.5 no-print">
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onStepSearch(e.shiftKey ? -1 : 1);
              if (e.key === 'Escape') onCloseSearch();
            }}
            placeholder={te('vpSearchPh')}
            aria-label={te('vpSearchPh')}
            className="w-44 text-[12.5px] bg-transparent outline-none text-[#14161A] dark:text-[#F1F3F6]"
          />
          <span className="font-mono text-[11px] tabular-nums text-[#6E7485] px-1">
            {searchQuery.trim()
              ? searchResults.length > 0
                ? `${activeSearchIdx + 1}/${searchResults.length}`
                : '0'
              : ''}
          </span>
          <button
            type="button"
            onClick={() => onStepSearch(-1)}
            disabled={searchResults.length === 0}
            aria-label={te('vpPrevMatch')}
            className="p-1 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] disabled:opacity-35"
          >
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onStepSearch(1)}
            disabled={searchResults.length === 0}
            aria-label={te('vpNextMatch')}
            className="p-1 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] disabled:opacity-35"
          >
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onCloseSearch}
            aria-label={tp('vpDelete')}
            className="p-1 rounded hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Scrollable desk */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 sm:p-6 md:p-8 pb-24"
      >
        <div
          className={
            viewMode === 'two-page'
              ? 'flex flex-wrap justify-center gap-6 items-start'
              : 'flex flex-col items-center gap-6'
          }
        >
          {visibleIndices.map((idx) => (
            <PdfPageSheet
              key={`${doc.id}-page-${idx}-${doc.pages[idx]?.rotation ?? 0}`}
              doc={doc}
              pdfJsDoc={pdfJsDoc}
              pageIndex={idx}
              zoom={props.zoom}
              activeTool={props.activeTool}
              toolColor={props.toolColor}
              toolStrokeWidth={props.toolStrokeWidth}
              toolFontSize={props.toolFontSize}
              activeStampLabel={props.activeStampLabel}
              activeSignature={props.activeSignature}
              formMode={props.formMode}
              selectedAnnotId={props.selectedAnnotId}
              selectedFieldId={props.selectedFieldId}
              onSelectAnnot={props.onSelectAnnot}
              onSelectField={props.onSelectField}
              onAddAnnotation={props.onAddAnnotation}
              onUpdateAnnotation={props.onUpdateAnnotation}
              onDeleteAnnotation={props.onDeleteAnnotation}
              onAddFormField={props.onAddFormField}
              onUpdateFormField={props.onUpdateFormField}
              onDeleteFormField={props.onDeleteFormField}
              onJumpPage={props.onJumpPage}
              authorName={props.authorName}
              searchMatchesOnPage={matchCountMap.get(idx) || 0}
              measureUnit={props.measureUnit}
              spellCheckEnabled={props.spellCheckEnabled}
              sheetRef={(el) => {
                sheetRefs.current[idx] = el;
              }}
            />
          ))}
        </div>
      </div>

      {/* Floating Bottom Page, View Mode & Zoom HUD */}
      <div
        aria-label={tp('vpHudAria')}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-2.5 h-10 bg-white/92 dark:bg-[#171A21]/92 backdrop-blur-md border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-lg no-print max-w-[calc(100%-24px)]"
      >
        {/* Page navigation */}
        <div className="flex items-center gap-0.5 text-[12px] tabular-nums font-mono shrink-0">
          <button
            type="button"
            disabled={currentPage <= 0}
            onClick={() => props.onJumpPage(currentPage - 1)}
            aria-label={te('vpPrevPage')}
            className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] text-[#525866] dark:text-[#A6ADBB] disabled:opacity-35"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <input
            type="number"
            min={1}
            max={Math.max(1, doc.pageCount)}
            value={doc.pageCount > 0 ? currentPage + 1 : 0}
            onChange={(e) => {
              const v = parseInt(e.target.value, 10);
              if (!Number.isNaN(v) && v >= 1 && v <= doc.pageCount) props.onJumpPage(v - 1);
            }}
            aria-label={te('orgPageLabel', { n: currentPage + 1 })}
            className="w-9 h-7 text-center bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
          />
          <span className="px-1 text-[#6E7485] dark:text-[#7E8696]">/ {doc.pageCount}</span>
          <button
            type="button"
            disabled={currentPage >= doc.pageCount - 1}
            onClick={() => props.onJumpPage(currentPage + 1)}
            aria-label={te('vpNextPage')}
            className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] text-[#525866] dark:text-[#A6ADBB] disabled:opacity-35"
          >
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="hidden sm:block w-px h-5 bg-[#E4E6EB] dark:bg-[#282D38] mx-0.5" aria-hidden="true" />

        {/* View mode toggle */}
        <div className="hidden sm:flex items-center bg-[#F3F4F6] dark:bg-[#0F1115] p-0.5 rounded-md border border-[#E4E6EB] dark:border-[#282D38] shrink-0">
          {[
            { id: 'continuous' as const, label: te('vpCont'), icon: Rows3 },
            { id: 'single' as const, label: te('vpSingle'), icon: FileText },
            { id: 'two-page' as const, label: te('vpTwo'), icon: Columns2 },
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeViewMode(m.id)}
                aria-label={m.label}
                title={m.label}
                className={`w-7 h-6 inline-flex items-center justify-center rounded transition-colors ${
                  viewMode === m.id
                    ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs'
                    : 'text-[#6E7485] dark:text-[#7E8696] hover:text-[#14161A] dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <div className="w-px h-5 bg-[#E4E6EB] dark:bg-[#282D38] mx-0.5" aria-hidden="true" />

        {/* Zoom controls */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onZoomChange(props.zoom - 0.15)}
            aria-label={te('vpZoomOut')}
            className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] text-[#525866] dark:text-[#A6ADBB]"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <select
            aria-label={te('vpZoomIn')}
            value={String(Math.round(props.zoom * 100))}
            onChange={(e) => onZoomChange(parseInt(e.target.value, 10) / 100)}
            className="h-7 px-1.5 font-mono text-[11.5px] tabular-nums bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6]"
          >
            {[50, 75, 90, 100, 115, 125, 150, 175, 200, 250, 300].map((v) => (
              <option key={v} value={v}>
                %{v}
              </option>
            ))}
            {![50, 75, 90, 100, 115, 125, 150, 175, 200, 250, 300].includes(
              Math.round(props.zoom * 100)
            ) && (
              <option value={Math.round(props.zoom * 100)}>%{Math.round(props.zoom * 100)}</option>
            )}
          </select>
          <button
            type="button"
            onClick={() => onZoomChange(props.zoom + 0.15)}
            aria-label={te('vpZoomIn')}
            className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] text-[#525866] dark:text-[#A6ADBB]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onFitWidth}
            aria-label={te('vpFitWidth')}
            title={te('vpFitWidth')}
            className="w-7 h-7 inline-flex items-center justify-center rounded-md hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] text-[#525866] dark:text-[#A6ADBB]"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
