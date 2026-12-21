import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
  SpellCheck,
  Wand2,
} from 'lucide-react';
import type { AiWriteMode, PdfAnnotation, PdfTabDocument, SpellIssue } from '../types/pdf';
import { requestAiSpellcheck, requestAiWrite } from '../utils/aiClient';
import { applyAllSpellFixes, applySpellFix, findSpellIssues, resolveAiIssuesToSpans } from '../utils/spellCheck';
import { useI18n } from '../i18n';

interface AiAssistantPanelProps {
  doc: PdfTabDocument;
  currentPage: number;
  selectedAnnot: PdfAnnotation | null;
  aiEnabled: boolean;
  onToggleAi: (enabled: boolean) => void;
  spellCheckEnabled: boolean;
  onToggleSpellCheck: (enabled: boolean) => void;
  onAddTextToPage: (text: string) => void;
  onUpdateAnnotationText: (id: string, text: string) => void;
}

export function AiAssistantPanel({
  doc,
  currentPage,
  selectedAnnot,
  aiEnabled,
  onToggleAi,
  spellCheckEnabled,
  onToggleSpellCheck,
  onAddTextToPage,
  onUpdateAnnotationText,
}: AiAssistantPanelProps) {
  const { lang, bcp47, t } = useI18n();
  const [prompt, setPrompt] = useState('');
  const [mode, setMode] = useState<AiWriteMode>('draft');
  const [outputText, setOutputText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const [spellBusy, setSpellBusy] = useState(false);
  const [aiIssues, setAiIssues] = useState<SpellIssue[]>([]);
  const [spellCheckedOnce, setSpellCheckedOnce] = useState(false);

  const modeOptions: Array<{ id: AiWriteMode; label: string }> = [
    { id: 'draft', label: t('modeDraft') },
    { id: 'formal', label: t('modeFormal') },
    { id: 'summarize', label: t('modeSummarize') },
    { id: 'expand', label: t('modeExpand') },
    { id: 'simplify', label: t('modeSimplify') },
    { id: 'rewrite', label: t('modeRewrite') },
  ];

  const isTextSelected = selectedAnnot && (selectedAnnot.kind === 'text' || selectedAnnot.kind === 'note');
  const targetText = isTextSelected
    ? selectedAnnot.text || ''
    : doc.pages[currentPage]?.text || '';

  const localIssues = useMemo(
    () => (spellCheckEnabled && lang === 'tr' ? findSpellIssues(targetText) : []),
    [spellCheckEnabled, lang, targetText],
  );

  const combinedIssues = useMemo(() => {
    if (!spellCheckEnabled) return [];
    if (aiIssues.length === 0) return localIssues;
    return resolveAiIssuesToSpans(targetText, aiIssues, localIssues);
  }, [spellCheckEnabled, targetText, localIssues, aiIssues]);

  const inputCls =
    'w-full px-2.5 py-2 text-[12.5px] bg-white dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]';
  const primaryBtn =
    'w-full h-9 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] dark:hover:bg-[#C8282B] disabled:opacity-45 rounded-md transition-colors';
  const secondaryBtn =
    'w-full h-8 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-[#F3F4F6] hover:bg-[#E5E7EB] dark:bg-[#1E222B] dark:hover:bg-[#282D38] border border-[#E4E6EB] dark:border-[#2F3542] rounded-md transition-colors disabled:opacity-45';

  const handleGenerate = async () => {
    if (!aiEnabled) return;
    if (mode === 'draft' && !prompt.trim()) {
      setError(t('aiPromptPanelPlaceholder'));
      return;
    }
    if (mode !== 'draft' && !targetText.trim() && !prompt.trim()) {
      setError(t('aiNoText'));
      return;
    }

    setBusy(true);
    setError('');
    try {
      const result = await requestAiWrite({
        mode,
        prompt: prompt.trim() || undefined,
        text: mode === 'draft' && !isTextSelected ? undefined : targetText.trim() || undefined,
        title: doc.metadata.title || doc.name,
        language: lang,
      });
      setOutputText(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeepSpellcheck = async () => {
    if (!aiEnabled || !spellCheckEnabled || !targetText.trim()) return;
    setSpellBusy(true);
    setError('');
    try {
      const found = await requestAiSpellcheck({ text: targetText, language: lang });
      const merged = resolveAiIssuesToSpans(targetText, found, localIssues);
      setAiIssues(merged.filter((x) => x.source === 'ai'));
      setSpellCheckedOnce(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setSpellBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-4">
      {/* Quick enable/disable controls */}
      <div className="p-2.5 rounded-lg bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14161A] dark:text-white">
            <Sparkles className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
            {t('aiAssistantLabel')}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={aiEnabled}
            aria-label={t('aiAssistantLabel')}
            onClick={() => onToggleAi(!aiEnabled)}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
              aiEnabled ? 'bg-[#C8282B] dark:bg-[#E04346]' : 'bg-[#CBD5E1] dark:bg-[#2F3542]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                aiEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E4E6EB] dark:border-[#282D38]">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#14161A] dark:text-white">
            <SpellCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
            {t('spellCheckLabel')}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={spellCheckEnabled}
            aria-label={t('spellCheckLabel')}
            onClick={() => onToggleSpellCheck(!spellCheckEnabled)}
            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
              spellCheckEnabled ? 'bg-[#2563EB] dark:bg-[#3B82F6]' : 'bg-[#CBD5E1] dark:bg-[#2F3542]'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                spellCheckEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* AI Writer Section */}
      {!aiEnabled ? (
        <div className="p-3 rounded-lg bg-[#F3F4F6] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] space-y-2.5 text-[12px] text-[#525866] dark:text-[#A6ADBB]">
          <p className="leading-relaxed">{t('aiDisabledDesc')}</p>
          <button type="button" onClick={() => onToggleAi(true)} className={secondaryBtn}>
            <Sparkles className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
            {t('aiEnableBtn')}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#14161A] dark:text-white">
            <Wand2 className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
            <span>{t('aiWriteHeading')}</span>
          </div>

          <div className="text-[11px] text-[#6E7485] dark:text-[#7E8696]">
            {isTextSelected ? t('aiSourceSelected') : t('aiSourcePage', { page: currentPage + 1 })}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {modeOptions.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`h-7 px-2 text-[11.5px] font-medium rounded border transition-colors ${
                  mode === m.id
                    ? 'border-[#C8282B] bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/15 dark:text-[#FF8A8C]'
                    : 'border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21] text-[#374151] dark:text-[#CBD5E1]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            lang={bcp47}
            spellCheck={spellCheckEnabled}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              mode === 'draft' ? t('aiPromptPanelPlaceholder') : t('aiExtraPlaceholder')
            }
            className={`${inputCls} resize-y leading-snug`}
          />

          <button type="button" disabled={busy} onClick={() => void handleGenerate()} className={primaryBtn}>
            {busy ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                {t('aiPreparing')}
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {mode === 'draft' ? t('aiWriteBtn') : t('aiApply')}
              </>
            )}
          </button>

          {error && (
            <div className="p-2.5 rounded-md text-[11.5px] bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] dark:bg-[#2B1719] dark:text-[#FCA5A5] dark:border-[#7F1D1D]">
              {error}
            </div>
          )}

          {outputText && (
            <div className="space-y-2 pt-2 border-t border-[#E4E6EB] dark:border-[#282D38]">
              <div className="text-[11px] font-medium text-[#525866] dark:text-[#A6ADBB]">
                {t('aiResultHeading')}
              </div>
              <textarea
                rows={5}
                lang={bcp47}
                spellCheck={spellCheckEnabled}
                value={outputText}
                onChange={(e) => setOutputText(e.target.value)}
                className={`${inputCls} leading-relaxed resize-y`}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onAddTextToPage(outputText)}
                  className="h-8 px-2 inline-flex items-center justify-center gap-1 text-[11.5px] font-semibold text-white bg-[#14161A] dark:bg-white dark:text-[#14161A] rounded-md"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('aiAddToPage')}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="h-8 px-2 inline-flex items-center justify-center gap-1 text-[11.5px] font-medium bg-[#F3F4F6] dark:bg-[#1E222B] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#2F3542] rounded-md"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" aria-hidden="true" />
                      {t('aiCopied')}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      {t('aiCopy')}
                    </>
                  )}
                </button>
              </div>
              {isTextSelected && (
                <button
                  type="button"
                  onClick={() => onUpdateAnnotationText(selectedAnnot.id, outputText)}
                  className={secondaryBtn}
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  {t('aiReplaceSelected')}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Word-style Spell & Grammar Checker */}
      {spellCheckEnabled && (
        <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#14161A] dark:text-white">
              <SpellCheck className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" aria-hidden="true" />
              {t('spellCheckLabel')}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#6E7485]">
              {t('aiFindings', { count: combinedIssues.length })}
            </span>
          </div>

          {aiEnabled && (
            <button
              type="button"
              disabled={spellBusy || !targetText.trim()}
              onClick={() => void handleDeepSpellcheck()}
              className={secondaryBtn}
            >
              {spellBusy ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  {t('aiChecking')}
                </>
              ) : (
                <>
                  <SpellCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  {isTextSelected
                    ? t('aiCheckSelected')
                    : t('aiCheckPage', { page: currentPage + 1 })}
                </>
              )}
            </button>
          )}

          {combinedIssues.length === 0 ? (
            <div className="inline-flex items-center gap-1.5 text-[11.5px] text-[#16A34A] dark:text-[#4ADE80]">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {!targetText.trim()
                  ? t('aiNoText')
                  : spellCheckedOnce
                    ? t('aiNoErrorsDeep')
                    : t('aiNoErrorsFast')}
              </span>
            </div>
          ) : (
            <div className="space-y-2">
              {isTextSelected && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAnnotationText(
                      selectedAnnot.id,
                      applyAllSpellFixes(targetText, combinedIssues),
                    );
                    setAiIssues([]);
                  }}
                  className="w-full h-7.5 text-[11.5px] font-semibold rounded-md bg-[#14161A] dark:bg-white text-white dark:text-[#14161A]"
                >
                  {t('fixAll')} ({combinedIssues.length})
                </button>
              )}
              <ul className="space-y-1.5 max-h-56 overflow-y-auto">
                {combinedIssues.map((issue) => (
                  <li
                    key={issue.id}
                    className="p-2 rounded-md bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] space-y-1 text-[11.5px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 truncate">
                        <span className="line-through text-[#C8282B] dark:text-[#FF8A8C]">
                          {issue.wrong}
                        </span>
                        <span className="mx-1.5 text-[#6E7485]">→</span>
                        <span className="font-semibold text-[#14161A] dark:text-white">
                          {issue.suggestion}
                        </span>
                      </div>
                      {isTextSelected && (
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateAnnotationText(
                              selectedAnnot.id,
                              applySpellFix(targetText, issue),
                            );
                            setAiIssues((prev) => prev.filter((x) => x.id !== issue.id));
                          }}
                          className="text-[11px] font-semibold text-[#C8282B] dark:text-[#FF8A8C] hover:underline shrink-0"
                        >
                          {t('fix')}
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6E7485] dark:text-[#7E8696] leading-snug">
                      {issue.reason}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
