import { useEffect, useRef, useState } from 'react';
import type * as pdfjsLib from 'pdfjs-dist';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Copy,
  FilePlus2,
  FolderPlus,
  RotateCcw,
  RotateCw,
  Scissors,
  Trash2,
} from 'lucide-react';
import type { PdfTabDocument } from '../types/pdf';
import { renderPageToCanvas } from '../utils/pdfEngine';
import { parsePageRange } from '../utils/pdfMath';
import { useI18n } from '../i18n';
import { useExtraI18n } from '../i18n/extra';
import { usePanelI18n } from '../i18n/panel';

interface OrganizeViewProps {
  doc: PdfTabDocument | null;
  pdfJsDoc: pdfjsLib.PDFDocumentProxy | null;
  onRotatePages: (indices: number[], delta: number) => Promise<void>;
  onDeletePages: (indices: number[]) => Promise<void>;
  onDuplicatePage: (pageIndex: number) => Promise<void>;
  onReorderPage: (fromIndex: number, toIndex: number) => Promise<void>;
  onReversePages: () => Promise<void>;
  onInsertBlankPage: (afterIndex: number) => Promise<void>;
  onInsertFromPdf: (file: File) => Promise<void>;
  onExtractRange: (indices: number[]) => Promise<void>;
  onSplitEveryN: (n: number) => Promise<void>;
  onOpenPageInEditor: (pageIndex: number) => void;
  onOpenFileClick: () => void;
}

function OrganizeCard({
  pdfJsDoc,
  pageIndex,
  rotation,
  total,
  selected,
  onToggleSelect,
  onOpen,
  onRotateLeft,
  onRotateRight,
  onDuplicate,
  onDelete,
  onMoveLeft,
  onMoveRight,
  onDragStart,
  onDrop,
}: {
  pdfJsDoc: pdfjsLib.PDFDocumentProxy | null;
  pageIndex: number;
  rotation: number;
  total: number;
  selected: boolean;
  onToggleSelect: () => void;
  onOpen: () => void;
  onRotateLeft: () => void;
  onRotateRight: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onDragStart: () => void;
  onDrop: () => void;
}) {
  const { te } = useExtraI18n();
  const { tp } = usePanelI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!pdfJsDoc || !canvasRef.current) return;
    renderPageToCanvas(pdfJsDoc, pageIndex, canvasRef.current, 0.32).catch(() => {
      // ignore cancel
    });
  }, [pdfJsDoc, pageIndex, rotation]);

  const pageLbl = te('orgPageLabel', { n: pageIndex + 1 });

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onDrop();
      }}
      className={`group flex flex-col bg-white dark:bg-[#171A21] border rounded-lg p-3 gap-2.5 transition-all ${
        selected
          ? 'border-[#C8282B] ring-2 ring-[#C8282B]/25'
          : 'border-[#E4E6EB] dark:border-[#282D38] hover:border-[#9CA3AF]'
      }`}
    >
      <div className="flex items-center justify-between text-[11.5px]">
        <label className="flex items-center gap-1.5 cursor-pointer font-mono tabular-nums font-semibold text-[#14161A] dark:text-[#F1F3F6]">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggleSelect}
            aria-label={pageLbl}
            className="accent-[#C8282B]"
          />
          {pageLbl}
        </label>
        <span className="font-mono text-[10.5px] tabular-nums text-[#6E7485]">
          {rotation}°
        </span>
      </div>

      <button
        type="button"
        onClick={onOpen}
        aria-label={pageLbl}
        className="w-full aspect-[3/4] bg-[#F3F4F6] dark:bg-[#0F1115] rounded flex items-center justify-center overflow-hidden p-2"
      >
        <canvas ref={canvasRef} className="max-w-full max-h-full object-contain bg-white shadow-sm" />
      </button>

      <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#E4E6EB] dark:border-[#282D38]">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={pageIndex === 0}
            onClick={onMoveLeft}
            aria-label={tp('orgMoveLeft', { n: pageIndex + 1 })}
            className="p-1.5 rounded text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] disabled:opacity-30"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={pageIndex >= total - 1}
            onClick={onMoveRight}
            aria-label={tp('orgMoveRight', { n: pageIndex + 1 })}
            className="p-1.5 rounded text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] disabled:opacity-30"
          >
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onRotateLeft}
            aria-label={tp('orgRotateLeft', { n: pageIndex + 1 })}
            className="p-1.5 rounded text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B]"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onRotateRight}
            aria-label={tp('orgRotateRight', { n: pageIndex + 1 })}
            className="p-1.5 rounded text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B]"
          >
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            aria-label={tp('orgDuplicate', { n: pageIndex + 1 })}
            className="p-1.5 rounded text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B]"
          >
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={total <= 1}
            onClick={onDelete}
            aria-label={tp('orgDelete', { n: pageIndex + 1 })}
            className="p-1.5 rounded text-[#525866] hover:text-[#C8282B] hover:bg-[#FDF2F2] dark:hover:bg-[#E04346]/15 disabled:opacity-30"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function OrganizeView(props: OrganizeViewProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const { doc, pdfJsDoc } = props;
  const [selected, setSelected] = useState<number[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [rangeInput, setRangeInput] = useState('');
  const [splitEvery, setSplitEvery] = useState(1);
  const insertPdfRef = useRef<HTMLInputElement | null>(null);

  if (!doc) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center bg-[#F3F4F6] dark:bg-[#0F1115] p-8 text-center gap-4">
        <p className="text-[15px] text-[#525866] dark:text-[#A6ADBB]">
          {te('orgEmptyMsg')}
        </p>
        <button
          type="button"
          onClick={props.onOpenFileClick}
          className="h-9 px-4 text-[13px] font-semibold text-white bg-[#C8282B] rounded-md"
        >
          {t('openPdf')}
        </button>
      </main>
    );
  }

  const toggle = (idx: number) => {
    setSelected((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx].sort((a, b) => a - b)
    );
  };

  const targetIndices =
    selected.length > 0 ? selected : Array.from({ length: doc.pageCount }, (_, i) => i);

  const btnCls =
    'h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] rounded-md text-[#14161A] dark:text-[#F1F3F6] whitespace-nowrap transition-colors';

  return (
    <main className="flex-1 flex flex-col overflow-hidden bg-[#F3F4F6] dark:bg-[#0F1115]">
      {/* Organize action bar */}
      <div className="shrink-0 bg-white dark:bg-[#171A21] border-b border-[#E4E6EB] dark:border-[#282D38] px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] font-semibold text-[#14161A] dark:text-white mr-1 tabular-nums">
            {te('orgPageCount', { count: doc.pageCount })}{' '}
            {selected.length > 0 ? te('orgSelectedCount', { count: selected.length }) : ''}
          </span>
          <button
            type="button"
            onClick={() =>
              setSelected((prev) =>
                prev.length === doc.pageCount
                  ? []
                  : Array.from({ length: doc.pageCount }, (_, i) => i)
              )
            }
            className="h-8 px-2.5 text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] hover:text-[#14161A] dark:hover:text-white rounded-md whitespace-nowrap"
          >
            {selected.length === doc.pageCount ? te('orgDeselectAll') : te('orgSelectAll')}
          </button>
          <div className="hidden sm:block w-px h-5 bg-[#E4E6EB] dark:bg-[#282D38] mx-0.5" aria-hidden="true" />
          <button type="button" onClick={() => props.onRotatePages(targetIndices, 90)} className={btnCls}>
            <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
            {te('orgRotate90')}
          </button>
          <button type="button" onClick={() => props.onInsertBlankPage(doc.pageCount - 1)} className={btnCls}>
            <FilePlus2 className="w-3.5 h-3.5" aria-hidden="true" />
            {te('orgBlankPage')}
          </button>
          <input
            ref={insertPdfRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) props.onInsertFromPdf(f);
              e.target.value = '';
            }}
          />
          <button type="button" onClick={() => insertPdfRef.current?.click()} className={btnCls}>
            <FolderPlus className="w-3.5 h-3.5" aria-hidden="true" />
            {te('orgInsertPdf')}
          </button>
          <button type="button" onClick={props.onReversePages} className={btnCls}>
            <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
            {te('orgReverse')}
          </button>
          {selected.length > 0 && selected.length < doc.pageCount && (
            <button
              type="button"
              onClick={async () => {
                await props.onDeletePages(selected);
                setSelected([]);
              }}
              className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C8282B] dark:text-[#FCA5A5] bg-[#FDF2F2] dark:bg-[#2B1719] border border-[#FECACA] dark:border-[#7F1D1D] rounded-md whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              {te('orgDeleteSelected')}
            </button>
          )}
        </div>

        {/* Extract & Split */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={rangeInput}
              onChange={(e) => setRangeInput(e.target.value)}
              placeholder={te('orgRangePh')}
              aria-label={te('orgRangePh')}
              className="w-28 h-8 px-2 text-[12px] font-mono bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
            />
            <button
              type="button"
              onClick={() => {
                const indices = rangeInput.trim()
                  ? parsePageRange(rangeInput, doc.pageCount)
                  : selected;
                if (indices.length > 0) props.onExtractRange(indices);
              }}
              className={btnCls}
            >
              <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
              {te('orgExtract')}
            </button>
          </div>

          <div className="flex items-center gap-1">
            <select
              value={splitEvery}
              onChange={(e) => setSplitEvery(Number(e.target.value))}
              aria-label={te('orgSplitBtn')}
              className="h-8 px-2.5 text-[12px] font-mono bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
            >
              {[1, 2, 3, 5].map((n) => (
                <option key={n} value={n}>
                  {te('orgSplitEvery', { n })}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => props.onSplitEveryN(splitEvery)}
              className={btnCls}
            >
              {te('orgSplitBtn')}
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8">
        <div className="max-w-[1260px] mx-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {Array.from({ length: doc.pageCount }, (_, i) => (
            <OrganizeCard
              key={`${doc.id}-org-${i}-${doc.pages[i]?.rotation ?? 0}`}
              pdfJsDoc={pdfJsDoc}
              pageIndex={i}
              rotation={doc.pages[i]?.rotation ?? 0}
              total={doc.pageCount}
              selected={selected.includes(i)}
              onToggleSelect={() => toggle(i)}
              onOpen={() => props.onOpenPageInEditor(i)}
              onRotateLeft={() => props.onRotatePages([i], -90)}
              onRotateRight={() => props.onRotatePages([i], 90)}
              onDuplicate={() => props.onDuplicatePage(i)}
              onDelete={() => props.onDeletePages([i])}
              onMoveLeft={() => props.onReorderPage(i, i - 1)}
              onMoveRight={() => props.onReorderPage(i, i + 1)}
              onDragStart={() => setDragIdx(i)}
              onDrop={() => {
                if (dragIdx !== null && dragIdx !== i) props.onReorderPage(dragIdx, i);
                setDragIdx(null);
              }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
