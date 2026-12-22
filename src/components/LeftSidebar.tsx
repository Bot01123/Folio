import { useEffect, useRef, useState } from 'react';
import type * as pdfjsLib from 'pdfjs-dist';
import {
  Bookmark,
  Check,
  Download,
  FileText,
  MessageSquare,
  Paperclip,
  Plus,
  RotateCw,
  Trash2,
  X,
} from 'lucide-react';
import type { LeftSidebarTab, PdfTabDocument } from '../types/pdf';
import { renderPageToCanvas } from '../utils/pdfEngine';
import { formatBytes, formatDateTr } from '../utils/pdfMath';
import { useI18n } from '../i18n';
import { useExtraI18n } from '../i18n/extra';
import { usePanelI18n } from '../i18n/panel';

interface LeftSidebarProps {
  doc: PdfTabDocument;
  pdfJsDoc: pdfjsLib.PDFDocumentProxy | null;
  activeTab: LeftSidebarTab;
  onChangeTab: (tab: LeftSidebarTab) => void;
  currentPage: number;
  onJumpPage: (pageIndex: number) => void;
  onRotatePage: (pageIndex: number, delta: number) => void;
  onDeletePage: (pageIndex: number) => void;
  onAddBookmark: (title: string, pageIndex: number) => void;
  onDeleteBookmark: (id: string) => void;
  onDeleteAnnotation: (id: string) => void;
  onToggleResolveAnnotation: (id: string) => void;
  onAddAttachment: (file: File) => void;
  onRemoveAttachment: (id: string) => void;
  onClose: () => void;
}

function ThumbnailItem({
  pdfJsDoc,
  pageIndex,
  active,
  onClick,
  onRotate,
  onDelete,
  canDelete,
}: {
  pdfJsDoc: pdfjsLib.PDFDocumentProxy | null;
  pageIndex: number;
  active: boolean;
  onClick: () => void;
  onRotate: () => void;
  onDelete: () => void;
  canDelete: boolean;
}) {
  const { tp } = usePanelI18n();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!pdfJsDoc || !canvasRef.current) return;
    renderPageToCanvas(pdfJsDoc, pageIndex, canvasRef.current, 0.24).catch(() => {
      // ignore render cancel
    });
    return () => {
      cancelled = true;
      void cancelled;
    };
  }, [pdfJsDoc, pageIndex]);

  return (
    <div className="group flex flex-col items-center gap-1.5">
      <div className="relative w-full flex justify-center">
        <button
          type="button"
          onClick={onClick}
          aria-label={tp('sbGotoPage', { n: pageIndex + 1 })}
          className={`p-1 rounded-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] ${
            active
              ? 'ring-2 ring-[#C8282B] dark:ring-[#E04346] bg-white dark:bg-[#1E222B]'
              : 'ring-1 ring-[#E4E6EB] dark:ring-[#282D38] hover:ring-[#9CA3AF] bg-white'
          }`}
        >
          <canvas
            ref={canvasRef}
            className="block max-w-[144px] h-auto bg-white rounded-[2px]"
          />
        </button>

        <div className="absolute top-2 right-4 hidden group-hover:flex items-center gap-1 bg-white/95 dark:bg-[#171A21]/95 border border-[#E4E6EB] dark:border-[#282D38] rounded-md p-0.5 shadow-sm">
          <button
            type="button"
            onClick={onRotate}
            aria-label={tp('sbRotatePage', { n: pageIndex + 1 })}
            className="w-6 h-6 inline-flex items-center justify-center rounded text-[#525866] dark:text-[#A6ADBB] hover:text-[#14161A] dark:hover:text-white hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B]"
          >
            <RotateCw className="w-3 h-3" aria-hidden="true" />
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={tp('sbDeletePage', { n: pageIndex + 1 })}
              className="w-6 h-6 inline-flex items-center justify-center rounded text-[#525866] hover:text-[#C8282B] hover:bg-[#FDF2F2] dark:hover:bg-[#E04346]/15"
            >
              <Trash2 className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      <span
        className={`font-mono text-[11px] tabular-nums ${
          active ? 'text-[#C8282B] dark:text-[#FF8A8C] font-semibold' : 'text-[#6E7485] dark:text-[#7E8696]'
        }`}
      >
        {pageIndex + 1}
      </span>
    </div>
  );
}

export function LeftSidebar({
  doc,
  pdfJsDoc,
  activeTab,
  onChangeTab,
  currentPage,
  onJumpPage,
  onRotatePage,
  onDeletePage,
  onAddBookmark,
  onDeleteBookmark,
  onDeleteAnnotation,
  onToggleResolveAnnotation,
  onAddAttachment,
  onRemoveAttachment,
  onClose,
}: LeftSidebarProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const { tp } = usePanelI18n();
  const [newBmTitle, setNewBmTitle] = useState('');
  const [commentFilter, setCommentFilter] = useState<'all' | 'note' | 'highlight' | 'redact'>('all');
  const attachInputRef = useRef<HTMLInputElement | null>(null);

  const filteredAnnots = doc.annotations.filter((a) => {
    if (commentFilter === 'all') return true;
    if (commentFilter === 'note') return a.kind === 'note' || a.kind === 'text';
    if (commentFilter === 'highlight')
      return a.kind === 'highlight' || a.kind === 'underline' || a.kind === 'strikeout';
    if (commentFilter === 'redact') return a.kind === 'redact';
    return true;
  });

  const tabs: Array<{ id: LeftSidebarTab; label: string; short: string; icon: typeof FileText; count?: number }> = [
    { id: 'thumbnails', label: t('tabPages'), short: t('tabPages'), icon: FileText },
    { id: 'bookmarks', label: t('tabBookmarks'), short: t('tabBookmarks'), icon: Bookmark, count: doc.bookmarks.length },
    { id: 'comments', label: t('tabComments'), short: t('tabComments'), icon: MessageSquare, count: doc.annotations.length },
    { id: 'attachments', label: t('tabAttachments'), short: t('tabAttachments'), icon: Paperclip, count: doc.attachments.length },
  ];

  return (
    <>
      {/* Mobile sheet backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-30 bg-black/35 lg:hidden no-print"
      />
      <aside
        aria-label={tp('sbAria')}
        className="fixed inset-y-0 left-0 z-40 lg:static w-[244px] shrink-0 bg-[#FAFAFB] dark:bg-[#14171D] border-r border-[#E4E6EB] dark:border-[#282D38] shadow-xl lg:shadow-none flex flex-col overflow-hidden no-print"
      >
        {/* Mobile header close */}
        <div className="lg:hidden px-3 h-10 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
          <span className="text-[12px] font-semibold text-[#14161A] dark:text-[#F1F3F6]">
            {te('sbPanelTitle')}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white rounded"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Tab switcher with readable short labels */}
        <div className="grid grid-cols-4 border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeTab(t.id)}
                aria-label={t.label}
                title={t.label}
                className={`relative h-[52px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C8282B] ${
                  active
                    ? 'text-[#C8282B] dark:text-[#FF8A8C] bg-white dark:bg-[#171A21]'
                    : 'text-[#6E7485] dark:text-[#7E8696] hover:text-[#14161A] dark:hover:text-white'
                }`}
              >
                <span className="relative inline-flex items-center">
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  {typeof t.count === 'number' && t.count > 0 && (
                    <span className="ml-0.5 font-mono text-[9.5px] tabular-nums font-semibold">
                      {t.count}
                    </span>
                  )}
                </span>
                <span className="text-[10px] font-medium leading-none">{t.short}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#C8282B] dark:bg-[#E04346]"
                  />
                )}
              </button>
            );
          })}
        </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {activeTab === 'thumbnails' && (
          <div className="flex flex-col gap-4">
            {Array.from({ length: doc.pageCount }, (_, i) => (
              <ThumbnailItem
                key={`${doc.id}-thumb-${i}-${doc.pages[i]?.rotation ?? 0}`}
                pdfJsDoc={pdfJsDoc}
                pageIndex={i}
                active={currentPage === i}
                onClick={() => onJumpPage(i)}
                onRotate={() => onRotatePage(i, 90)}
                onDelete={() => onDeletePage(i)}
                canDelete={doc.pageCount > 1}
              />
            ))}
          </div>
        )}

        {activeTab === 'bookmarks' && (
          <div className="flex flex-col gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newBmTitle.trim()) return;
                onAddBookmark(newBmTitle.trim(), currentPage);
                setNewBmTitle('');
              }}
              className="flex flex-col gap-2"
            >
              <label htmlFor="new-bm-input" className="text-[11.5px] font-medium text-[#525866] dark:text-[#A6ADBB]">
                {te('sbAddBm', { n: currentPage + 1 })}
              </label>
              <div className="flex gap-1.5">
                <input
                  id="new-bm-input"
                  type="text"
                  value={newBmTitle}
                  onChange={(e) => setNewBmTitle(e.target.value)}
                  placeholder={te('sbBmPh')}
                  className="flex-1 min-w-0 h-8 px-2.5 text-[12.5px] bg-white dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
                />
                <button
                  type="submit"
                  aria-label={te('sbAddBm', { n: currentPage + 1 })}
                  className="w-8 h-8 inline-flex items-center justify-center rounded-md bg-[#14161A] dark:bg-[#F1F3F6] text-white dark:text-[#14161A] shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>

            {doc.bookmarks.length === 0 ? (
              <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed py-4 text-center">
                {te('sbBmEmpty')}
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
                {doc.bookmarks.map((bm) => (
                  <li key={bm.id} className="group py-2 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onJumpPage(bm.pageIndex)}
                      className="flex-1 min-w-0 text-left text-[12.5px] text-[#14161A] dark:text-[#F1F3F6] hover:text-[#C8282B] dark:hover:text-[#FF8A8C] truncate"
                    >
                      {bm.title}
                    </button>
                    <span className="font-mono text-[11px] tabular-nums text-[#6E7485] shrink-0">
                      {tp('sbPageShort', { n: bm.pageIndex + 1 })}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteBookmark(bm.id)}
                      aria-label={tp('sbDeleteBm', { title: bm.title })}
                      className="opacity-0 group-hover:opacity-100 text-[#6E7485] hover:text-[#C8282B] shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'comments' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-1 p-0.5 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-md text-[11px] font-medium">
              {[
                { id: 'all' as const, label: te('sbAll') },
                { id: 'note' as const, label: te('sbNote') },
                { id: 'highlight' as const, label: te('sbHighlight') },
                { id: 'redact' as const, label: te('sbRedact') },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setCommentFilter(f.id)}
                  className={`flex-1 py-1 rounded transition-colors ${
                    commentFilter === f.id
                      ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs'
                      : 'text-[#6E7485] dark:text-[#7E8696]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredAnnots.length === 0 ? (
              <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed py-4 text-center">
                {te('sbCommentsEmpty')}
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
                {filteredAnnots.map((a) => (
                  <li key={a.id} className="py-2.5 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[#6E7485] dark:text-[#7E8696]">
                      <button
                        type="button"
                        onClick={() => onJumpPage(a.pageIndex)}
                        className="font-medium text-[#14161A] dark:text-[#F1F3F6] hover:text-[#C8282B] tabular-nums"
                      >
                        {tp('sbPageKind', { n: a.pageIndex + 1, kind: a.kind })}
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleResolveAnnotation(a.id)}
                          aria-label={a.resolved ? tp('sbReopen') : tp('sbMarkResolved')}
                          className={`p-1 rounded ${
                            a.resolved
                              ? 'text-[#16A34A]'
                              : 'hover:text-[#16A34A]'
                          }`}
                        >
                          <Check className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteAnnotation(a.id)}
                          aria-label={tp('sbDeleteAnnot')}
                          className="p-1 rounded hover:text-[#C8282B]"
                        >
                          <Trash2 className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <p
                      className={`text-[12.5px] leading-snug ${
                        a.resolved
                          ? 'line-through text-[#6E7485]'
                          : 'text-[#374151] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {a.text || a.stampLabel || a.signerName || a.linkUrl || tp('sbMarkFallback')}
                    </p>
                    <span className="text-[10.5px] text-[#6E7485] dark:text-[#7E8696]">
                      {a.author || te('sbUserFallback')} · {formatDateTr(a.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {activeTab === 'attachments' && (
          <div className="flex flex-col gap-3">
            <input
              ref={attachInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onAddAttachment(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => attachInputRef.current?.click()}
              className="w-full h-9 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-medium border border-dashed border-[#CBD5E1] dark:border-[#3A4150] rounded-md text-[#374151] dark:text-[#CBD5E1] hover:border-[#C8282B] hover:text-[#C8282B] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {te('sbAddAttachment')}
            </button>

            {doc.attachments.length === 0 ? (
              <p className="text-[12.5px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed py-4 text-center">
                {te('sbAttachmentsEmpty')}
              </p>
            ) : (
              <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
                {doc.attachments.map((att) => (
                  <li key={att.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12.5px] font-medium text-[#14161A] dark:text-[#F1F3F6] truncate">
                        {att.name}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#6E7485]">
                        {formatBytes(att.size)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={att.dataUrl}
                        download={att.name}
                        aria-label={tp('sbDownloadFile', { name: att.name })}
                        className="p-1.5 text-[#525866] hover:text-[#14161A] dark:hover:text-white"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onRemoveAttachment(att.id)}
                        aria-label={tp('sbRemoveFile', { name: att.name })}
                        className="p-1.5 text-[#525866] hover:text-[#C8282B]"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      </aside>
    </>
  );
}
