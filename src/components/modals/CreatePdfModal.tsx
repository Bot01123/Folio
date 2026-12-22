import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  FilePlus2,
  Loader2,
  RotateCcw,
  Sparkles,
  SpellCheck,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import type { AiWriteMode, SpellIssue } from '../../types/pdf';
import { requestAiSpellcheck, requestAiSuggestion, requestAiWrite } from '../../utils/aiClient';
import { createBlankPdf, createTextPdf, mergePdfSources } from '../../utils/pdfEngine';
import {
  applyAllSpellFixes,
  applySpellFix,
  findSpellIssues,
  resolveAiIssuesToSpans,
  splitTextWithHighlights,
} from '../../utils/spellCheck';
import { useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';

interface CreatePdfModalProps {
  open: boolean;
  defaultAuthor: string;
  aiEnabled: boolean;
  onToggleAi: (enabled: boolean) => void;
  spellCheckEnabled: boolean;
  onToggleSpellCheck: (enabled: boolean) => void;
  onClose: () => void;
  onCreated: (name: string, bytes: Uint8Array) => Promise<void>;
}

export function CreatePdfModal({
  open,
  defaultAuthor,
  aiEnabled,
  onToggleAi,
  spellCheckEnabled,
  onToggleSpellCheck,
  onClose,
  onCreated,
}: CreatePdfModalProps) {
  const { lang, bcp47, t } = useI18n();
  const { te } = useExtraI18n();
  const [mode, setMode] = useState<'blank' | 'text' | 'images'>('blank');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState(defaultAuthor);
  const [pageSize, setPageSize] = useState<'A4' | 'Letter' | 'Legal' | 'A3'>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [pageCount, setPageCount] = useState(1);
  const [textBody, setTextBody] = useState('');
  const [prevTextBody, setPrevTextBody] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  // AI suggestion & drafting state
  const [suggestion, setSuggestion] = useState('');
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiSpellIssues, setAiSpellIssues] = useState<SpellIssue[]>([]);
  const [aiSpellBusy, setAiSpellBusy] = useState(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const suggestAbortRef = useRef<AbortController | null>(null);

  const aiQuickModes: Array<{ id: AiWriteMode; label: string }> = [
    { id: 'formal', label: t('modeFormal') },
    { id: 'summarize', label: t('modeSummarize') },
    { id: 'expand', label: t('modeExpand') },
    { id: 'simplify', label: t('modeSimplify') },
  ];

  useEffect(() => {
    if (open) {
      setAuthor(defaultAuthor);
      setAiError('');
    } else {
      suggestAbortRef.current?.abort();
      setSuggestion('');
      setSuggestLoading(false);
    }
  }, [open, defaultAuthor]);

  // Clear AI state immediately when user disables AI
  useEffect(() => {
    if (!aiEnabled) {
      suggestAbortRef.current?.abort();
      setSuggestion('');
      setSuggestLoading(false);
      setAiError('');
      setAiSpellIssues([]);
    }
  }, [aiEnabled]);

  // Debounced inline AI continuation suggestion while typing
  useEffect(() => {
    if (!open || mode !== 'text' || !aiEnabled) return;
    if (textBody.trim().length < 14) {
      setSuggestion('');
      return;
    }

    const timer = window.setTimeout(async () => {
      suggestAbortRef.current?.abort();
      const ctrl = new AbortController();
      suggestAbortRef.current = ctrl;
      setSuggestLoading(true);
      try {
        const next = await requestAiSuggestion(
          { text: textBody, title: title.trim() || undefined, language: lang },
          ctrl.signal,
        );
        if (!ctrl.signal.aborted) {
          setSuggestion(next);
          setAiError('');
        }
      } catch {
        if (!ctrl.signal.aborted) {
          setSuggestion('');
        }
      } finally {
        if (!ctrl.signal.aborted) setSuggestLoading(false);
      }
    }, 950);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, mode, aiEnabled, textBody, title, lang]);

  // Clear stale AI spell results when text changes substantially
  useEffect(() => {
    if (aiSpellIssues.length > 0) {
      setAiSpellIssues((prev) =>
        prev.filter((i) => textBody.slice(i.start, i.end) === i.wrong),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textBody]);

  // Run local Turkish typo dictionary only when Turkish is selected; other languages use native browser spellcheck + Gemini AI spellcheck.
  const localSpellIssues = useMemo(
    () => (spellCheckEnabled && lang === 'tr' ? findSpellIssues(textBody) : []),
    [spellCheckEnabled, lang, textBody],
  );

  const combinedSpellIssues = useMemo(() => {
    if (!spellCheckEnabled) return [];
    if (aiSpellIssues.length === 0) return localSpellIssues;
    return resolveAiIssuesToSpans(textBody, aiSpellIssues, localSpellIssues);
  }, [spellCheckEnabled, textBody, localSpellIssues, aiSpellIssues]);

  const highlightSegments = useMemo(
    () => splitTextWithHighlights(textBody, combinedSpellIssues),
    [textBody, combinedSpellIssues],
  );

  if (!open) return null;

  const acceptSuggestion = () => {
    if (!suggestion) return;
    const spacer = textBody.length > 0 && !/\s$/.test(textBody) ? ' ' : '';
    setPrevTextBody(textBody);
    setTextBody(`${textBody}${spacer}${suggestion}`);
    setSuggestion('');
  };

  const handleAiWrite = async (writeMode: AiWriteMode) => {
    if (!aiEnabled) return;
    if (writeMode === 'draft' && !aiPrompt.trim()) return;
    if (writeMode !== 'draft' && !textBody.trim()) {
      setAiError(t('aiNoText'));
      return;
    }

    setAiBusy(true);
    setAiError('');
    setSuggestion('');
    try {
      const result = await requestAiWrite({
        mode: writeMode,
        prompt: aiPrompt.trim() || undefined,
        text: textBody.trim() || undefined,
        title: title.trim() || undefined,
        language: lang,
      });
      setPrevTextBody(textBody);
      setTextBody(result);
      if (writeMode === 'draft') setAiPrompt('');
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error');
    } finally {
      setAiBusy(false);
    }
  };

  const handleAiDeepSpellcheck = async () => {
    if (!aiEnabled || !spellCheckEnabled || !textBody.trim()) return;
    setAiSpellBusy(true);
    setAiError('');
    try {
      const raw = await requestAiSpellcheck({ text: textBody, language: lang });
      const merged = resolveAiIssuesToSpans(textBody, raw, localSpellIssues);
      setAiSpellIssues(merged.filter((i) => i.source === 'ai'));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error');
    } finally {
      setAiSpellBusy(false);
    }
  };

  const resetDraft = () => {
    setTitle('');
    setTextBody('');
    setPrevTextBody(null);
    setSuggestion('');
    setAiPrompt('');
    setAiSpellIssues([]);
    setSelectedImages([]);
  };

  const handleQuickBlank = async () => {
    setBusy(true);
    try {
      const fileName = te('quickBlankFileName');
      const cleanTitle = fileName.replace(/\.pdf$/i, '');
      const bytes = await createBlankPdf({
        pageSize: 'A4',
        orientation: 'portrait',
        pageCount: 1,
        title: cleanTitle,
        author: author.trim() || undefined,
      });
      await onCreated(fileName, bytes);
      resetDraft();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async () => {
    setBusy(true);
    try {
      const cleanTitle = title.trim().replace(/\.pdf$/i, '') || 'Document';
      const fileName = `${cleanTitle}.pdf`;
      let bytes: Uint8Array;
      if (mode === 'blank') {
        bytes = await createBlankPdf({
          pageSize,
          orientation,
          pageCount,
          title: cleanTitle,
          author: author.trim() || undefined,
        });
      } else if (mode === 'text') {
        bytes = await createTextPdf(cleanTitle, textBody, author.trim() || undefined);
      } else {
        if (selectedImages.length === 0) return;
        const sources = await Promise.all(
          selectedImages.map(async (f) => ({
            name: f.name,
            bytes: new Uint8Array(await f.arrayBuffer()),
            type: 'image' as const,
          })),
        );
        bytes = await mergePdfSources(sources);
      }
      await onCreated(fileName, bytes);
      resetDraft();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('createTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${mode === 'text' ? 'max-w-[640px]' : 'max-w-[500px]'} max-h-[92vh] flex flex-col bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden transition-[max-width] duration-150`}
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            {t('createTitle')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-[13px] overflow-y-auto">
          {/* 1-click instant plain blank PDF */}
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleQuickBlank()}
            className="w-full px-3.5 py-2.5 flex items-center justify-between gap-3 rounded-lg bg-[#FDF2F2] dark:bg-[#E04346]/12 border border-[#FECACA] dark:border-[#E04346]/35 hover:border-[#C8282B] dark:hover:border-[#E04346] transition-colors text-left disabled:opacity-50"
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <FilePlus2 className="w-4 h-4 text-[#C8282B] dark:text-[#FF8A8C] shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block font-semibold text-[13px] text-[#14161A] dark:text-white leading-tight">
                  {te('quickBlankBtn')}
                </span>
                <span className="block text-[11.5px] text-[#525866] dark:text-[#A6ADBB] leading-tight mt-0.5">
                  {te('quickBlankHint')}
                </span>
              </span>
            </span>
            <span className="text-[11.5px] font-semibold text-[#C8282B] dark:text-[#FF8A8C] shrink-0">
              A4 →
            </span>
          </button>

          <div className="grid grid-cols-3 gap-1 p-1 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-md font-medium text-[12.5px]">
            {[
              { id: 'blank' as const, label: t('createBlank') },
              { id: 'text' as const, label: t('createFromText') },
              { id: 'images' as const, label: t('createFromImages') },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`py-1.5 rounded ${
                  mode === m.id
                    ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs'
                    : 'text-[#6E7485]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="create-title"
                className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1"
              >
                {t('docName')}
              </label>
              <input
                id="create-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('docNamePlaceholder')}
                className="w-full h-9 px-3 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
            </div>
            <div>
              <label
                htmlFor="create-author"
                className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1"
              >
                {t('authorOptional')}
              </label>
              <input
                id="create-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder={t('authorFromProfile')}
                className="w-full h-9 px-3 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
              />
            </div>
          </div>

          {mode === 'blank' && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="create-size"
                  className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1"
                >
                  {t('pageSize')}
                </label>
                <select
                  id="create-size"
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value as 'A4' | 'Letter' | 'Legal' | 'A3')}
                  className="w-full h-9 px-2 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                >
                  <option value="A4">A4</option>
                  <option value="Letter">Letter</option>
                  <option value="Legal">Legal</option>
                  <option value="A3">A3</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="create-orient"
                  className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1"
                >
                  {t('orientation')}
                </label>
                <select
                  id="create-orient"
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                  className="w-full h-9 px-2 bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                >
                  <option value="portrait">{t('portrait')}</option>
                  <option value="landscape">{t('landscape')}</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="create-count"
                  className="block text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1"
                >
                  {t('pagesLabel')}
                </label>
                <input
                  id="create-count"
                  type="number"
                  min={1}
                  max={50}
                  value={pageCount}
                  onChange={(e) => setPageCount(Number(e.target.value) || 1)}
                  className="w-full h-9 px-2.5 font-mono bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                />
              </div>
            </div>
          )}

          {mode === 'text' && (
            <div className="space-y-2.5">
              {/* Header controls with quick AI & Spellcheck toggles */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="create-body"
                  className="text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB]"
                >
                  {t('textContent')}
                </label>
                <div className="flex items-center gap-1.5">
                  {prevTextBody !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setTextBody(prevTextBody);
                        setPrevTextBody(null);
                      }}
                      className="h-6.5 px-2 inline-flex items-center gap-1 text-[11px] font-medium rounded border border-[#E4E6EB] dark:border-[#282D38] text-[#525866] dark:text-[#A6ADBB] hover:text-[#14161A] dark:hover:text-white"
                    >
                      <RotateCcw className="w-3 h-3" aria-hidden="true" />
                      {t('undo')}
                    </button>
                  )}
                  <button
                    type="button"
                    aria-pressed={spellCheckEnabled}
                    onClick={() => onToggleSpellCheck(!spellCheckEnabled)}
                    className={`h-6.5 px-2 inline-flex items-center gap-1 text-[11px] font-medium rounded border transition-colors ${
                      spellCheckEnabled
                        ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#1D4ED8] dark:bg-[#2563EB]/15 dark:text-[#93C5FD]'
                        : 'border-[#E4E6EB] dark:border-[#282D38] text-[#6E7485]'
                    }`}
                  >
                    <SpellCheck className="w-3 h-3" aria-hidden="true" />
                    {spellCheckEnabled ? t('spellOn') : t('spellOff')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={aiEnabled}
                    onClick={() => onToggleAi(!aiEnabled)}
                    className={`h-6.5 px-2 inline-flex items-center gap-1 text-[11px] font-medium rounded border transition-colors ${
                      aiEnabled
                        ? 'border-[#C8282B]/40 bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/15 dark:text-[#FF8A8C]'
                        : 'border-[#E4E6EB] dark:border-[#282D38] text-[#6E7485]'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" aria-hidden="true" />
                    {aiEnabled ? t('aiOn') : t('aiOff')}
                  </button>
                </div>
              </div>

              {/* Word-style wavy red underline overlay editor */}
              <div className="relative rounded-md border border-[#E4E6EB] dark:border-[#282D38] bg-[#F7F8FA] dark:bg-[#0F1115] focus-within:ring-2 focus-within:ring-[#C8282B] focus-within:border-transparent overflow-hidden">
                {spellCheckEnabled && (
                  <div
                    ref={backdropRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden p-3 text-[13.5px] leading-[1.6] font-sans whitespace-pre-wrap break-words text-[#14161A] dark:text-[#F1F3F6]"
                  >
                    {highlightSegments.map((seg, i) =>
                      seg.issue ? (
                        <mark
                          key={`${seg.issue.id}-${i}`}
                          className="bg-transparent text-inherit underline decoration-wavy decoration-[#C8282B] dark:decoration-[#FF6B6E] decoration-[1.5px] underline-offset-[3px]"
                        >
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={i}>{seg.text}</span>
                      ),
                    )}
                    {textBody.endsWith('\n') ? '\n ' : ''}
                  </div>
                )}
                <textarea
                  id="create-body"
                  rows={7}
                  lang={bcp47}
                  spellCheck={spellCheckEnabled}
                  value={textBody}
                  onChange={(e) => setTextBody(e.target.value)}
                  onScroll={(e) => {
                    if (backdropRef.current) {
                      backdropRef.current.scrollTop = e.currentTarget.scrollTop;
                      backdropRef.current.scrollLeft = e.currentTarget.scrollLeft;
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Tab' && aiEnabled && suggestion) {
                      e.preventDefault();
                      acceptSuggestion();
                    }
                  }}
                  placeholder={t('textPlaceholder')}
                  className={`relative z-10 w-full block p-3 text-[13.5px] leading-[1.6] font-sans bg-transparent resize-y outline-none ${
                    spellCheckEnabled
                      ? 'text-transparent caret-[#14161A] dark:caret-white selection:bg-[#C8282B]/20 selection:text-[#14161A] dark:selection:text-white placeholder:text-[#8E95A5]'
                      : 'text-[#14161A] dark:text-[#F1F3F6]'
                  }`}
                />
              </div>

              {/* Inline AI continuation suggestion */}
              {aiEnabled && (suggestLoading || suggestion) && (
                <div className="flex items-start justify-between gap-2 px-3 py-2 rounded-md bg-[#FDF2F2]/80 dark:bg-[#E04346]/10 border border-[#FECACA] dark:border-[#E04346]/30 text-[12px]">
                  {suggestLoading ? (
                    <span className="inline-flex items-center gap-1.5 text-[#6E7485] dark:text-[#A6ADBB]">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      {t('aiSuggestLoading')}
                    </span>
                  ) : (
                    <>
                      <div className="min-w-0 text-[#374151] dark:text-[#E5E7EB]">
                        <span className="font-semibold text-[#C8282B] dark:text-[#FF8A8C] mr-1.5">
                          {t('aiSuggestionLabel')}
                        </span>
                        <span className="italic">{suggestion}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={acceptSuggestion}
                          className="h-6 px-2 rounded bg-[#C8282B] dark:bg-[#E04346] text-white text-[11px] font-semibold"
                        >
                          {t('aiAddTab')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSuggestion('')}
                          aria-label={t('close')}
                          className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Word-style Spellcheck Fix Bar */}
              {spellCheckEnabled && (
                <div className="px-3 py-2 rounded-md bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                    {combinedSpellIssues.length === 0 ? (
                      <span className="inline-flex items-center gap-1.5 text-[#16A34A] dark:text-[#4ADE80] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {textBody.trim() ? t('spellNoIssues') : t('spellReady')}
                      </span>
                    ) : (
                      <span className="font-semibold text-[#C8282B] dark:text-[#FF8A8C] tabular-nums">
                        {t('spellCount', { count: combinedSpellIssues.length })}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5">
                      {aiEnabled && textBody.trim() && (
                        <button
                          type="button"
                          disabled={aiSpellBusy}
                          onClick={handleAiDeepSpellcheck}
                          className="h-6 px-2 inline-flex items-center gap-1 rounded border border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21] text-[#374151] dark:text-[#CBD5E1] hover:border-[#C8282B] disabled:opacity-50"
                        >
                          {aiSpellBusy ? (
                            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
                          ) : (
                            <SpellCheck className="w-3 h-3" aria-hidden="true" />
                          )}
                          {t('aiCheckBtn')}
                        </button>
                      )}
                      {combinedSpellIssues.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPrevTextBody(textBody);
                            setTextBody(applyAllSpellFixes(textBody, combinedSpellIssues));
                            setAiSpellIssues([]);
                          }}
                          className="h-6 px-2 rounded bg-[#14161A] dark:bg-white text-white dark:text-[#14161A] font-medium"
                        >
                          {t('fixAll')}
                        </button>
                      )}
                    </div>
                  </div>
                  {combinedSpellIssues.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {combinedSpellIssues.slice(0, 8).map((issue) => (
                        <button
                          key={issue.id}
                          type="button"
                          title={issue.reason}
                          onClick={() => {
                            setPrevTextBody(textBody);
                            setTextBody(applySpellFix(textBody, issue));
                            setAiSpellIssues((prev) => prev.filter((x) => x.id !== issue.id));
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white dark:bg-[#171A21] border border-[#FECACA] dark:border-[#7F1D1D] text-[11.5px] hover:border-[#C8282B] transition-colors"
                        >
                          <span className="line-through text-[#C8282B] dark:text-[#FF8A8C]">
                            {issue.wrong}
                          </span>
                          <span className="text-[#6E7485]">→</span>
                          <span className="font-semibold text-[#14161A] dark:text-white">
                            {issue.suggestion}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Prompt-based AI Writing Assistant */}
              {aiEnabled && (
                <div className="p-3 rounded-md bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] space-y-2">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-[#14161A] dark:text-white">
                    <Wand2 className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
                    <span>{t('aiWriteHeading')}</span>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && aiPrompt.trim() && !aiBusy) {
                          e.preventDefault();
                          void handleAiWrite('draft');
                        }
                      }}
                      placeholder={t('aiPromptPlaceholder')}
                      className="flex-1 min-w-0 h-8 px-2.5 text-[12.5px] bg-white dark:bg-[#171A21] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                    />
                    <button
                      type="button"
                      disabled={aiBusy || !aiPrompt.trim()}
                      onClick={() => void handleAiWrite('draft')}
                      className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] disabled:opacity-45 rounded-md shrink-0"
                    >
                      {aiBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {t('aiWriteBtn')}
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {aiQuickModes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        disabled={aiBusy || !textBody.trim()}
                        onClick={() => void handleAiWrite(m.id)}
                        className="h-6 px-2.5 text-[11px] font-medium rounded border border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21] text-[#374151] dark:text-[#CBD5E1] hover:border-[#C8282B] disabled:opacity-40"
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {aiError && (
                <div className="px-3 py-2 rounded-md text-[12px] bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] dark:bg-[#2B1719] dark:text-[#FCA5A5] dark:border-[#7F1D1D]">
                  {aiError}
                </div>
              )}
            </div>
          )}

          {mode === 'images' && (
            <label className="flex flex-col items-center justify-center gap-2 p-8 border border-dashed border-[#CBD5E1] dark:border-[#3A4150] rounded-lg cursor-pointer bg-[#F7F8FA] dark:bg-[#0F1115] text-center">
              <Upload className="w-5 h-5 text-[#6E7485]" aria-hidden="true" />
              <span className="text-[12.5px] text-[#525866] dark:text-[#A6ADBB]">
                {selectedImages.length > 0
                  ? t('imagesSelected', { count: selectedImages.length })
                  : t('imagesPrompt')}
              </span>
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => setSelectedImages(Array.from(e.target.files || []))}
              />
            </label>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#E4E6EB] dark:border-[#282D38] flex justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 text-[13px] font-medium text-[#525866] dark:text-[#A6ADBB] rounded-md"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            disabled={busy || (mode === 'images' && selectedImages.length === 0)}
            onClick={handleCreate}
            className="h-9 px-5 text-[13px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] disabled:opacity-45 rounded-md"
          >
            {busy ? t('creating') : t('createAndOpen')}
          </button>
        </div>
      </div>
    </div>
  );
}
