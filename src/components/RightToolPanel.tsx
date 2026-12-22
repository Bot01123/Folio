import { useEffect, useState } from 'react';
import type * as pdfjsLib from 'pdfjs-dist';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Droplets,
  EyeOff,
  FileInput,
  Loader2,
  Lock,
  Minimize2,
  PanelTop,
  PenTool,
  Play,
  Plus,
  Printer,
  ScanText,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  Workflow,
  X,
} from 'lucide-react';
import { AiAssistantPanel } from './AiAssistantPanel';
import { useI18n } from '../i18n';
import { useExtraI18n } from '../i18n/extra';
import { usePanelI18n } from '../i18n/panel';
import { getOcrLangCode, validateEncryptPassword } from '../utils/pdfFonts';
import { createTextPdf } from '../utils/pdfEngine';
import { downloadBytes } from '../utils/storage';
import type {
  ActionPipeline,
  ActiveTool,
  FormField,
  PdfAnnotation,
  PdfTabDocument,
  RightPanelSection,
  SavedSignature,
} from '../types/pdf';
import {
  computeCompressionSavings,
  evaluateAccessibilityAndPreflight,
  formatBatesNumber,
  formatBytes,
} from '../utils/pdfMath';

interface RightToolPanelProps {
  doc: PdfTabDocument;
  section: RightPanelSection;
  onChangeSection: (s: RightPanelSection) => void;
  activeTool: ActiveTool;
  onSelectTool: (t: ActiveTool) => void;
  toolColor: string;
  onToolColorChange: (c: string) => void;
  toolStrokeWidth: number;
  onToolStrokeWidthChange: (w: number) => void;
  toolFontSize: number;
  onToolFontSizeChange: (s: number) => void;
  activeStampLabel: string;
  onStampLabelChange: (lbl: string) => void;
  measureUnit: 'mm' | 'cm' | 'in' | 'pt';
  onMeasureUnitChange: (u: 'mm' | 'cm' | 'in' | 'pt') => void;
  selectedAnnot: PdfAnnotation | null;
  selectedField: FormField | null;
  onUpdateAnnotation: (id: string, patch: Partial<PdfAnnotation>) => void;
  onDeleteAnnotation: (id: string) => void;
  onUpdateFormField: (id: string, patch: Partial<FormField>) => void;
  onDeleteFormField: (id: string) => void;
  formMode: 'edit' | 'fill';
  onFormModeChange: (m: 'edit' | 'fill') => void;
  signatures: SavedSignature[];
  activeSignature: SavedSignature | null;
  onSelectSignature: (s: SavedSignature) => void;
  onDeleteSignature: (id: string) => void;
  onOpenSignatureModal: () => void;
  onUpdateDoc: (patch: Partial<PdfTabDocument>) => void;
  onApplyRedactions: () => Promise<void>;
  onSanitizeMetadata: () => Promise<void>;
  onCompressPdf: (scale: number, quality: number, grayscale: boolean) => Promise<number>;
  onFlattenPdf: () => Promise<void>;
  onGrayscalePdf: () => Promise<void>;
  onExportEnhancedScan: () => Promise<void>;
  onExportText: () => void;
  onExportFormJson: () => void;
  onImportFormJson: (file: File) => void;
  actionPipelines: ActionPipeline[];
  onRunActionPipeline: (pipeline: ActionPipeline) => Promise<void>;
  onOpenAddBookmark: () => void;
  currentPage: number;
  aiEnabled: boolean;
  onToggleAi: (enabled: boolean) => void;
  spellCheckEnabled: boolean;
  onToggleSpellCheck: (enabled: boolean) => void;
  onAddTextToPage: (text: string) => void;
  pdfJsDoc?: pdfjsLib.PDFDocumentProxy | null;
  onEncryptAndDownload?: (opts: {
    userPassword: string;
    ownerPassword?: string;
    allowPrint: boolean;
    allowCopy: boolean;
  }) => Promise<void>;
}

const COLOR_SWATCHES = ['#14161A', '#C8282B', '#2563EB', '#16A34A', '#F59E0B', '#D946EF', '#0891B2'];
const STAMP_PRESET_KEYS = [
  'stampApproved',
  'stampRejected',
  'stampDraft',
  'stampConfidential',
  'stampUrgent',
  'stampReviewed',
  'stampPaid',
  'stampFinal',
] as const;

const SECTION_TITLES: Record<RightPanelSection, string> = {
  none: '',
  properties: 'Araç Özellikleri',
  watermark: 'Filigran',
  'header-footer': 'Üstbilgi ve Altbilgi',
  bates: 'Bates Numaralandırma',
  crop: 'Sayfa Kırpma',
  background: 'Arka Plan Rengi',
  metadata: 'Belge Özellikleri',
  'fill-sign': 'Doldur ve İmzala',
  forms: 'Form Hazırla',
  redact: 'Sansürle (Redaksiyon)',
  protect: 'Koruma ve Temizleme',
  optimize: 'Optimize Et ve Küçült',
  preflight: 'Baskı ve Preflight',
  scan: 'Tara ve Metin Tanı',
  accessibility: 'Erişilebilirlik Denetimi',
  'read-aloud': 'Sesli Oku',
  actions: 'Eylem Sihirbazı',
  export: 'Dışa Aktar',
  ai: 'Yapay Zeka ve Yazım',
};

const SECTION_GROUPS: Array<{
  label: string;
  items: Array<{ id: RightPanelSection; label: string }>;
}> = [
  {
    label: 'Düzenleme ve Biçim',
    items: [
      { id: 'ai', label: 'Yapay Zeka ve Yazım' },
      { id: 'properties', label: 'Araç Özellikleri' },
      { id: 'watermark', label: 'Filigran' },
      { id: 'header-footer', label: 'Üstbilgi ve Altbilgi' },
      { id: 'bates', label: 'Bates Numaralandırma' },
      { id: 'crop', label: 'Sayfa Kırpma' },
      { id: 'background', label: 'Arka Plan Rengi' },
      { id: 'metadata', label: 'Belge Özellikleri' },
    ],
  },
  {
    label: 'İmza ve Form',
    items: [
      { id: 'fill-sign', label: 'Doldur ve İmzala' },
      { id: 'forms', label: 'Form Hazırla' },
    ],
  },
  {
    label: 'Güvenlik',
    items: [
      { id: 'redact', label: 'Sansürle (Redaksiyon)' },
      { id: 'protect', label: 'Koruma ve Temizleme' },
    ],
  },
  {
    label: 'Optimizasyon, Baskı ve Araçlar',
    items: [
      { id: 'optimize', label: 'Optimize Et ve Küçült' },
      { id: 'preflight', label: 'Baskı ve Preflight' },
      { id: 'scan', label: 'Tara ve Metin Tanı (OCR)' },
      { id: 'accessibility', label: 'Erişilebilirlik Denetimi' },
      { id: 'read-aloud', label: 'Sesli Oku' },
      { id: 'actions', label: 'Eylem Sihirbazı' },
    ],
  },
];

const RAIL_ITEMS: Array<{
  id: RightPanelSection;
  label: string;
  icon: typeof SlidersHorizontal;
}> = [
  { id: 'ai', label: 'Yapay Zeka ve Yazım', icon: Sparkles },
  { id: 'properties', label: 'Araç Özellikleri', icon: SlidersHorizontal },
  { id: 'fill-sign', label: 'Doldur ve İmzala', icon: PenTool },
  { id: 'forms', label: 'Form Hazırla', icon: FileInput },
  { id: 'watermark', label: 'Filigran', icon: Droplets },
  { id: 'header-footer', label: 'Üstbilgi ve Altbilgi', icon: PanelTop },
  { id: 'redact', label: 'Sansürle', icon: EyeOff },
  { id: 'protect', label: 'Koru ve Temizle', icon: ShieldCheck },
  { id: 'optimize', label: 'Optimize Et ve Küçült', icon: Minimize2 },
  { id: 'preflight', label: 'Baskı ve Preflight', icon: Printer },
  { id: 'scan', label: 'Tara ve OCR', icon: ScanText },
  { id: 'read-aloud', label: 'Sesli Oku', icon: Volume2 },
  { id: 'actions', label: 'Eylem Sihirbazı', icon: Workflow },
];

const OCR_LANGUAGE_OPTIONS = [
  { code: 'tur', label: 'Türkçe' },
  { code: 'eng', label: 'English' },
  { code: 'spa', label: 'Español' },
  { code: 'fra', label: 'Français' },
  { code: 'deu', label: 'Deutsch' },
  { code: 'por', label: 'Português' },
  { code: 'rus', label: 'Русский' },
  { code: 'chi_sim', label: '中文 (简体)' },
  { code: 'jpn', label: '日本語' },
];

export function RightToolPanel(props: RightToolPanelProps) {
  const { t, lang, bcp47 } = useI18n();
  const { te } = useExtraI18n();
  const { tp } = usePanelI18n();
  const { doc, section, onChangeSection } = props;
  const [compressScale, setCompressScale] = useState(1.25);
  const [compressQuality, setCompressQuality] = useState(0.72);
  const [compressGray, setCompressGray] = useState(false);
  const [lastCompressedSize, setLastCompressedSize] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');
  // Real encryption state
  const [encUserPwd, setEncUserPwd] = useState('');
  const [encOwnerPwd, setEncOwnerPwd] = useState('');
  const [encAllowPrint, setEncAllowPrint] = useState(true);
  const [encAllowCopy, setEncAllowCopy] = useState(true);
  const [encBusy, setEncBusy] = useState(false);
  const [encStatus, setEncStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  // Real OCR state
  const [ocrLang, setOcrLang] = useState(() => getOcrLangCode(lang));
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrDoneChars, setOcrDoneChars] = useState<number | null>(null);
  const [ocrError, setOcrError] = useState('');
  const [customStamp, setCustomStamp] = useState('');

  // Keep default OCR language aligned with active app language
  useEffect(() => {
    setOcrLang(getOcrLangCode(lang));
  }, [lang]);

  // Match speech synthesis voice to active language
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickMatchingVoice = (list: SpeechSynthesisVoice[]) => {
      const targetBcp = bcp47.toLowerCase();
      const targetShort = lang.toLowerCase();
      return (
        list.find((v) => v.lang.toLowerCase() === targetBcp) ||
        list.find((v) => v.lang.toLowerCase().startsWith(targetShort)) ||
        list[0]
      );
    };
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      const best = pickMatchingVoice(list);
      if (best) setSelectedVoiceUri(best.voiceURI);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [lang, bcp47]);

  const sectionTitles: Record<RightPanelSection, string> = {
    ...SECTION_TITLES,
    ai: t('aiPanelTitle'),
    properties: te('rpSecProps'),
    watermark: te('rpSecWm'),
    'header-footer': te('rpSecHf'),
    bates: te('rpSecBates'),
    crop: te('rpSecCrop'),
    background: te('rpSecBg'),
    metadata: te('rpSecMeta'),
    'fill-sign': te('rpSecFillSign'),
    forms: te('rpSecForms'),
    redact: te('rpSecRedact'),
    protect: te('rpSecProtect'),
    optimize: te('rpSecOptimize'),
    preflight: te('rpSecPreflight'),
    scan: te('rpSecScan'),
    accessibility: te('rpSecAccess'),
    'read-aloud': te('rpSecReadAloud'),
    actions: te('rpSecActions'),
  };

  const localizedGroups = SECTION_GROUPS.map((g, idx) => ({
    label:
      idx === 0
        ? te('rpGrpEdit')
        : idx === 1
          ? te('rpGrpSign')
          : idx === 2
            ? te('rpGrpSec')
            : te('rpGrpTools'),
    items: g.items.map((item) => ({
      id: item.id,
      label: sectionTitles[item.id] || item.label,
    })),
  }));

  const isOpen = section !== 'none';

  const inputCls =
    'w-full h-8 px-2.5 text-[12.5px] bg-white dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]';
  const labelCls = 'block text-[11.5px] font-medium text-[#525866] dark:text-[#A6ADBB] mb-1';
  const primaryBtn =
    'w-full h-9 inline-flex items-center justify-center gap-1.5 text-[12.5px] font-semibold text-white bg-[#C8282B] hover:bg-[#A91F22] dark:bg-[#E04346] dark:hover:bg-[#C8282B] disabled:opacity-45 rounded-md transition-colors';
  const secondaryBtn =
    'w-full h-8 inline-flex items-center justify-center gap-1.5 text-[12px] font-medium text-[#14161A] dark:text-[#F1F3F6] bg-[#F3F4F6] hover:bg-[#E5E7EB] dark:bg-[#1E222B] dark:hover:bg-[#282D38] border border-[#E4E6EB] dark:border-[#2F3542] rounded-md transition-colors';

  const runBusy = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const handleRunOcr = async () => {
    if (!props.pdfJsDoc || ocrBusy) return;
    setOcrBusy(true);
    setOcrError('');
    setOcrDoneChars(null);
    setOcrStatus(te('ocrBusy'));
    let worker: {
      recognize: (img: HTMLCanvasElement) => Promise<{ data: { text: string } }>;
      terminate: () => Promise<unknown>;
    } | null = null;
    try {
      const { createWorker } = await import('tesseract.js');
      worker = await createWorker(ocrLang, 1, {
        logger: (m: { status?: string; progress?: number }) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            const pct = Math.round(m.progress * 100);
            setOcrStatus(`${pct}%`);
          }
        },
      });
      const updatedPages = [...doc.pages];
      let totalChars = 0;
      for (let i = 0; i < doc.pageCount; i++) {
        setOcrStatus(te('ocrProgress', { page: i + 1, total: doc.pageCount, pct: 0 }));
        const page = await props.pdfJsDoc.getPage(i + 1);
        const vp = page.getViewport({ scale: 1.8 });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
          const res = await worker.recognize(canvas);
          const recognized = (res.data.text || '').trim();
          totalChars += recognized.length;
          if (updatedPages[i]) {
            updatedPages[i] = { ...updatedPages[i], text: recognized };
          }
        }
        setOcrStatus(
          te('ocrProgress', {
            page: i + 1,
            total: doc.pageCount,
            pct: Math.round(((i + 1) / Math.max(1, doc.pageCount)) * 100),
          }),
        );
      }
      props.onUpdateDoc({ pages: updatedPages });
      setOcrDoneChars(totalChars);
      setOcrStatus(te('ocrDone', { chars: totalChars }));
    } catch (err) {
      setOcrError(err instanceof Error ? err.message : te('ocrErr'));
      setOcrStatus('');
    } finally {
      if (worker) {
        try {
          await worker.terminate();
        } catch {
          // ignore
        }
      }
      setOcrBusy(false);
    }
  };

  const handleDownloadSearchablePdf = async () => {
    const cleanTitle = doc.name.replace(/\.pdf$/i, '');
    const fullText = doc.pages.map((p) => p.text).join('\n\n').trim();
    if (!fullText) return;
    const bytes = await createTextPdf(cleanTitle, fullText, doc.metadata.author || undefined);
    downloadBytes(bytes, `${cleanTitle}_ocr.pdf`);
  };

  const pendingRedactions = doc.annotations.filter((a) => a.kind === 'redact' && !a.redactionApplied);
  const issues =
    section === 'preflight' || section === 'accessibility'
      ? evaluateAccessibilityAndPreflight({
          metadata: doc.metadata,
          pages: doc.pages,
          bookmarks: doc.bookmarks,
          annotations: doc.annotations,
          formFields: doc.formFields,
        })
      : [];

  const handleSpeak = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const fullText = doc.pages.map((p) => p.text).join('\n\n').trim();
    if (!fullText) return;
    const utter = new SpeechSynthesisUtterance(fullText);
    utter.rate = speechRate;
    const v = voices.find((item) => item.voiceURI === selectedVoiceUri);
    if (v) utter.voice = v;
    else utter.lang = bcp47;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleStopSpeak = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="shrink-0 flex h-full no-print">
      {/* Mobile sheet backdrop */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={() => onChangeSection('none')}
          className="fixed inset-0 z-30 bg-black/35 lg:hidden"
        />
      )}

      {/* Inspector Drawer */}
      {isOpen && (
        <aside
          aria-label={tp('rpDrawerAria')}
          className="fixed inset-y-0 right-0 z-40 lg:static w-[292px] max-w-[90vw] shrink-0 bg-[#FAFAFB] dark:bg-[#14171D] border-l border-[#E4E6EB] dark:border-[#282D38] shadow-xl lg:shadow-none flex flex-col overflow-hidden"
        >
          {/* Panel header */}
          <div className="px-4 h-11 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
            <h2 className="text-[13px] font-semibold text-[#14161A] dark:text-[#F1F3F6] truncate">
              {sectionTitles[section]}
            </h2>
            <button
              type="button"
              onClick={() => onChangeSection('none')}
              aria-label={t('close')}
              className="p-1 rounded text-[#6E7485] hover:text-[#14161A] dark:hover:text-white"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Grouped section switcher */}
          <div className="px-3 py-2 border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
            <select
              aria-label={t('navTools')}
              value={section}
              onChange={(e) => onChangeSection(e.target.value as RightPanelSection)}
              className={inputCls}
            >
              {localizedGroups.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.items.map((qs) => (
                    <option key={qs.id} value={qs.id}>
                      {qs.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          {/* Panel body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-[12.5px]">
        {section === 'ai' && (
          <AiAssistantPanel
            doc={doc}
            currentPage={props.currentPage}
            selectedAnnot={props.selectedAnnot}
            aiEnabled={props.aiEnabled}
            onToggleAi={props.onToggleAi}
            spellCheckEnabled={props.spellCheckEnabled}
            onToggleSpellCheck={props.onToggleSpellCheck}
            onAddTextToPage={props.onAddTextToPage}
            onUpdateAnnotationText={(id, text) => props.onUpdateAnnotation(id, { text })}
          />
        )}

        {section === 'properties' && (
          <>
            <div>
              <span className={labelCls}>{tp('rpColor')}</span>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`${tp('rpColor')} ${c}`}
                    onClick={() => {
                      props.onToolColorChange(c);
                      if (props.selectedAnnot) props.onUpdateAnnotation(props.selectedAnnot.id, { color: c });
                    }}
                    className={`w-6 h-6 rounded-full border ${
                      props.toolColor === c ? 'ring-2 ring-offset-2 ring-[#C8282B]' : 'border-black/15'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="prop-stroke" className={labelCls}>
                {tp('rpStrokeWidth')} · <span className="font-mono tabular-nums">{props.toolStrokeWidth}px</span>
              </label>
              <input
                id="prop-stroke"
                type="range"
                min={1}
                max={10}
                value={props.toolStrokeWidth}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  props.onToolStrokeWidthChange(v);
                  if (props.selectedAnnot) props.onUpdateAnnotation(props.selectedAnnot.id, { strokeWidth: v });
                }}
                className="w-full accent-[#C8282B]"
              />
            </div>

            <div>
              <label htmlFor="prop-fontsize" className={labelCls}>
                {tp('rpFontSize')} · <span className="font-mono tabular-nums">{props.toolFontSize}pt</span>
              </label>
              <input
                id="prop-fontsize"
                type="range"
                min={8}
                max={42}
                value={props.toolFontSize}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  props.onToolFontSizeChange(v);
                  if (props.selectedAnnot) props.onUpdateAnnotation(props.selectedAnnot.id, { fontSize: v });
                }}
                className="w-full accent-[#C8282B]"
              />
            </div>

            <div>
              <span className={labelCls}>{tp('rpStampPresets')}</span>
              <div className="grid grid-cols-2 gap-1.5">
                {STAMP_PRESET_KEYS.map((key) => {
                  const lbl = tp(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        props.onStampLabelChange(lbl);
                        props.onSelectTool('stamp');
                      }}
                      className={`h-7 px-2 text-[11px] font-semibold rounded border transition-colors truncate ${
                        props.activeStampLabel === lbl && props.activeTool === 'stamp'
                          ? 'border-[#C8282B] bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/15 dark:text-[#FF8A8C]'
                          : 'border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21] text-[#374151] dark:text-[#CBD5E1]'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={customStamp}
                  onChange={(e) => setCustomStamp(e.target.value)}
                  placeholder={tp('rpCustomStampPh')}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!customStamp.trim()) return;
                    props.onStampLabelChange(customStamp.trim().toUpperCase());
                    props.onSelectTool('stamp');
                  }}
                  className="px-2.5 h-8 text-[11.5px] font-medium bg-[#14161A] dark:bg-[#F1F3F6] text-white dark:text-[#14161A] rounded-md shrink-0"
                >
                  {tp('rpPick')}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="measure-unit" className={labelCls}>
                {tp('rpMeasureUnit')}
              </label>
              <select
                id="measure-unit"
                value={props.measureUnit}
                onChange={(e) => props.onMeasureUnitChange(e.target.value as 'mm' | 'cm' | 'in' | 'pt')}
                className={inputCls}
              >
                <option value="mm">{tp('rpUnitMm')}</option>
                <option value="cm">{tp('rpUnitCm')}</option>
                <option value="in">{tp('rpUnitIn')}</option>
                <option value="pt">{tp('rpUnitPt')}</option>
              </select>
            </div>

            {props.selectedAnnot && (
              <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#14161A] dark:text-white">
                    {tp('rpSelectedItem', { kind: props.selectedAnnot.kind })}
                  </span>
                  <button
                    type="button"
                    onClick={() => props.onDeleteAnnotation(props.selectedAnnot!.id)}
                    aria-label={tp('rpDeleteItem')}
                    className="text-[#C8282B] hover:underline inline-flex items-center gap-1 text-[11.5px]"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    {tp('rpDelete')}
                  </button>
                </div>
                {props.selectedAnnot.kind === 'link' && (
                  <>
                    <div>
                      <label htmlFor="link-url" className={labelCls}>{tp('rpLinkUrl')}</label>
                      <input
                        id="link-url"
                        type="url"
                        value={props.selectedAnnot.linkUrl || ''}
                        onChange={(e) =>
                          props.onUpdateAnnotation(props.selectedAnnot!.id, {
                            linkUrl: e.target.value,
                            linkTargetPage: undefined,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor="link-page" className={labelCls}>{tp('rpLinkPage')}</label>
                      <input
                        id="link-page"
                        type="number"
                        min={1}
                        max={doc.pageCount}
                        value={props.selectedAnnot.linkTargetPage || ''}
                        onChange={(e) =>
                          props.onUpdateAnnotation(props.selectedAnnot!.id, {
                            linkTargetPage: e.target.value ? Number(e.target.value) : undefined,
                          })
                        }
                        className={inputCls}
                      />
                    </div>
                  </>
                )}
                <div>
                  <label htmlFor="annot-w" className={labelCls}>
                    {tp('rpWidth')} · <span className="font-mono tabular-nums">{Math.round(props.selectedAnnot.width * 100)}%</span>
                  </label>
                  <input
                    id="annot-w"
                    type="range"
                    min={4}
                    max={90}
                    value={Math.round(props.selectedAnnot.width * 100)}
                    onChange={(e) =>
                      props.onUpdateAnnotation(props.selectedAnnot!.id, {
                        width: Number(e.target.value) / 100,
                      })
                    }
                    className="w-full accent-[#C8282B]"
                  />
                </div>
              </div>
            )}
          </>
        )}

        {section === 'watermark' && (
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-medium text-[#14161A] dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={doc.watermark.enabled}
                onChange={(e) =>
                  props.onUpdateDoc({ watermark: { ...doc.watermark, enabled: e.target.checked } })
                }
                className="accent-[#C8282B]"
              />
              {tp('wmEnable')}
            </label>
            <div>
              <label htmlFor="wm-text" className={labelCls}>{tp('wmText')}</label>
              <input
                id="wm-text"
                type="text"
                value={doc.watermark.text}
                onChange={(e) =>
                  props.onUpdateDoc({ watermark: { ...doc.watermark, text: e.target.value } })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wm-pos" className={labelCls}>{tp('wmPosition')}</label>
              <select
                id="wm-pos"
                value={doc.watermark.position}
                onChange={(e) =>
                  props.onUpdateDoc({
                    watermark: {
                      ...doc.watermark,
                      position: e.target.value as 'center' | 'top' | 'bottom' | 'tile',
                    },
                  })
                }
                className={inputCls}
              >
                <option value="center">{tp('wmPosCenter')}</option>
                <option value="top">{tp('wmPosTop')}</option>
                <option value="bottom">{tp('wmPosBottom')}</option>
                <option value="tile">{tp('wmPosTile')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="wm-opacity" className={labelCls}>
                {tp('wmOpacity')} · <span className="font-mono tabular-nums">{Math.round(doc.watermark.opacity * 100)}%</span>
              </label>
              <input
                id="wm-opacity"
                type="range"
                min={5}
                max={80}
                value={Math.round(doc.watermark.opacity * 100)}
                onChange={(e) =>
                  props.onUpdateDoc({
                    watermark: { ...doc.watermark, opacity: Number(e.target.value) / 100 },
                  })
                }
                className="w-full accent-[#C8282B]"
              />
            </div>
            <div>
              <label htmlFor="wm-rot" className={labelCls}>
                {tp('wmAngle')} · <span className="font-mono tabular-nums">{doc.watermark.rotation}°</span>
              </label>
              <input
                id="wm-rot"
                type="range"
                min={-90}
                max={90}
                value={doc.watermark.rotation}
                onChange={(e) =>
                  props.onUpdateDoc({ watermark: { ...doc.watermark, rotation: Number(e.target.value) } })
                }
                className="w-full accent-[#C8282B]"
              />
            </div>
            <div>
              <label htmlFor="wm-range" className={labelCls}>{tp('wmRange')}</label>
              <input
                id="wm-range"
                type="text"
                placeholder={tp('wmRangePh')}
                value={doc.watermark.pageRange}
                onChange={(e) =>
                  props.onUpdateDoc({ watermark: { ...doc.watermark, pageRange: e.target.value } })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wm-color" className={labelCls}>{tp('rpColor')}</label>
              <input
                id="wm-color"
                type="color"
                value={doc.watermark.color}
                onChange={(e) =>
                  props.onUpdateDoc({ watermark: { ...doc.watermark, color: e.target.value } })
                }
                className="w-full h-8 rounded border border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#0F1115] p-0.5"
              />
            </div>
          </div>
        )}

        {section === 'header-footer' && (
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-medium text-[#14161A] dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={doc.headerFooter.enabled}
                onChange={(e) =>
                  props.onUpdateDoc({ headerFooter: { ...doc.headerFooter, enabled: e.target.checked } })
                }
                className="accent-[#C8282B]"
              />
              {tp('hfEnable')}
            </label>
            <p className="text-[11px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed">
              {tp('hfVars')} <span className="font-mono">{'{sayfa}'}</span>,{' '}
              <span className="font-mono">{'{toplam}'}</span>,{' '}
              <span className="font-mono">{'{tarih}'}</span>,{' '}
              <span className="font-mono">{'{dosya}'}</span>
            </p>
            {(
              [
                ['headerLeft', tp('hfLeft')],
                ['headerCenter', tp('hfCenter')],
                ['headerRight', tp('hfRight')],
                ['footerLeft', tp('hfFootLeft')],
                ['footerCenter', tp('hfFootCenter')],
                ['footerRight', tp('hfFootRight')],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label htmlFor={`hf-${key}`} className={labelCls}>{label}</label>
                <input
                  id={`hf-${key}`}
                  type="text"
                  value={doc.headerFooter[key]}
                  onChange={(e) =>
                    props.onUpdateDoc({
                      headerFooter: { ...doc.headerFooter, [key]: e.target.value },
                    })
                  }
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        )}

        {section === 'bates' && (
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-medium text-[#14161A] dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={doc.bates.enabled}
                onChange={(e) =>
                  props.onUpdateDoc({ bates: { ...doc.bates, enabled: e.target.checked } })
                }
                className="accent-[#C8282B]"
              />
              {tp('batesEnable')}
            </label>
            <div className="text-[11.5px] font-mono tabular-nums text-[#C8282B] dark:text-[#FF8A8C] py-1.5 border-y border-[#E4E6EB] dark:border-[#282D38]">
              {tp('batesPreview')} {formatBatesNumber(doc.bates, 0)} → {formatBatesNumber(doc.bates, Math.max(0, doc.pageCount - 1))}
            </div>
            <div>
              <label htmlFor="bates-prefix" className={labelCls}>{tp('batesPrefix')}</label>
              <input
                id="bates-prefix"
                type="text"
                value={doc.bates.prefix}
                onChange={(e) =>
                  props.onUpdateDoc({ bates: { ...doc.bates, prefix: e.target.value } })
                }
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="bates-start" className={labelCls}>{tp('batesStart')}</label>
                <input
                  id="bates-start"
                  type="number"
                  min={1}
                  value={doc.bates.startNumber}
                  onChange={(e) =>
                    props.onUpdateDoc({ bates: { ...doc.bates, startNumber: Number(e.target.value) || 1 } })
                  }
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="bates-digits" className={labelCls}>{tp('batesDigits')}</label>
                <input
                  id="bates-digits"
                  type="number"
                  min={3}
                  max={10}
                  value={doc.bates.digits}
                  onChange={(e) =>
                    props.onUpdateDoc({ bates: { ...doc.bates, digits: Number(e.target.value) || 6 } })
                  }
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label htmlFor="bates-pos" className={labelCls}>{tp('batesPos')}</label>
              <select
                id="bates-pos"
                value={doc.bates.position}
                onChange={(e) =>
                  props.onUpdateDoc({
                    bates: {
                      ...doc.bates,
                      position: e.target.value as 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
                    },
                  })
                }
                className={inputCls}
              >
                <option value="bottom-right">{tp('batesBR')}</option>
                <option value="bottom-left">{tp('batesBL')}</option>
                <option value="top-right">{tp('batesTR')}</option>
                <option value="top-left">{tp('batesTL')}</option>
              </select>
            </div>
          </div>
        )}

        {section === 'crop' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#525866] dark:text-[#A6ADBB] leading-relaxed">
              {tp('cropHint')}
            </p>
            {(
              [
                ['topMm', tp('cropTop')],
                ['rightMm', tp('cropRight')],
                ['bottomMm', tp('cropBottom')],
                ['leftMm', tp('cropLeft')],
              ] as const
            ).map(([k, lbl]) => (
              <div key={k}>
                <label htmlFor={`crop-${k}`} className={labelCls}>
                  {lbl} · <span className="font-mono tabular-nums">{doc.crop[k]} mm</span>
                </label>
                <input
                  id={`crop-${k}`}
                  type="range"
                  min={0}
                  max={50}
                  value={doc.crop[k]}
                  onChange={(e) =>
                    props.onUpdateDoc({ crop: { ...doc.crop, [k]: Number(e.target.value) } })
                  }
                  className="w-full accent-[#C8282B]"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                props.onUpdateDoc({
                  crop: { topMm: 0, rightMm: 0, bottomMm: 0, leftMm: 0, applyToAll: true },
                })
              }
              className={secondaryBtn}
            >
              {tp('cropReset')}
            </button>
          </div>
        )}

        {section === 'background' && (
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-medium text-[#14161A] dark:text-white cursor-pointer">
              <input
                type="checkbox"
                checked={doc.background.enabled}
                onChange={(e) =>
                  props.onUpdateDoc({ background: { ...doc.background, enabled: e.target.checked } })
                }
                className="accent-[#C8282B]"
              />
              {tp('bgEnable')}
            </label>
            <div className="flex gap-2">
              {['#FAF6EE', '#F1F5F9', '#FEF3C7', '#ECFDF5', '#EFF6FF'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => props.onUpdateDoc({ background: { ...doc.background, color: c, enabled: true } })}
                  className="w-7 h-7 rounded border border-[#CBD5E1]"
                  style={{ backgroundColor: c }}
                  aria-label={tp('bgTint', { c })}
                />
              ))}
            </div>
            <div>
              <label htmlFor="bg-op" className={labelCls}>
                {tp('bgOpacity')} · <span className="font-mono tabular-nums">{Math.round(doc.background.opacity * 100)}%</span>
              </label>
              <input
                id="bg-op"
                type="range"
                min={10}
                max={100}
                value={Math.round(doc.background.opacity * 100)}
                onChange={(e) =>
                  props.onUpdateDoc({
                    background: { ...doc.background, opacity: Number(e.target.value) / 100 },
                  })
                }
                className="w-full accent-[#C8282B]"
              />
            </div>
          </div>
        )}

        {section === 'metadata' && (
          <div className="space-y-3">
            {(
              [
                ['title', tp('metaTitle')],
                ['author', tp('metaAuthor')],
                ['subject', tp('metaSubject')],
                ['keywords', tp('metaKeywords')],
                ['language', tp('metaLanguage')],
                ['creator', tp('metaCreator')],
              ] as const
            ).map(([key, lbl]) => (
              <div key={key}>
                <label htmlFor={`meta-${key}`} className={labelCls}>{lbl}</label>
                <input
                  id={`meta-${key}`}
                  type="text"
                  value={doc.metadata[key]}
                  onChange={(e) =>
                    props.onUpdateDoc({ metadata: { ...doc.metadata, [key]: e.target.value } })
                  }
                  className={inputCls}
                />
              </div>
            ))}
            <div className="pt-2 border-t border-[#E4E6EB] dark:border-[#282D38] text-[11.5px] font-mono tabular-nums text-[#6E7485] space-y-1">
              <div>{tp('metaPages')}: {doc.pageCount}</div>
              <div>{tp('metaSize')}: {formatBytes(doc.bytes.byteLength)}</div>
              <div>
                {tp('metaDimensions')}: {Math.round((doc.pages[0]?.widthPt || 595) * 0.352778)} ×{' '}
                {Math.round((doc.pages[0]?.heightPt || 842) * 0.352778)} mm
              </div>
            </div>
          </div>
        )}

        {section === 'fill-sign' && (
          <div className="space-y-4">
            <div>
              <span className={labelCls}>{tp('fsQuickTools')}</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['fill-text', tp('fsText')],
                    ['fill-check', tp('fsCheck')],
                    ['fill-cross', tp('fsCross')],
                    ['fill-dot', tp('fsDot')],
                    ['fill-date', tp('fsDate')],
                  ] as const
                ).map(([tool, lbl]) => (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => props.onSelectTool(tool)}
                    className={`h-8 px-2 text-[12px] font-medium rounded-md border transition-colors ${
                      props.activeTool === tool
                        ? 'border-[#C8282B] bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/15 dark:text-[#FF8A8C]'
                        : 'border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21] text-[#374151] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-[#14161A] dark:text-white">
                  {tp('fsSavedSigs')}
                </span>
                <button
                  type="button"
                  onClick={props.onOpenSignatureModal}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#C8282B] dark:text-[#FF8A8C] hover:underline"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  {tp('fsNewSig')}
                </button>
              </div>

              {props.signatures.length === 0 ? (
                <button
                  type="button"
                  onClick={props.onOpenSignatureModal}
                  className={primaryBtn}
                >
                  {tp('fsCreateFirst')}
                </button>
              ) : (
                <div className="space-y-2">
                  {props.signatures.map((sig) => {
                    const selected = props.activeSignature?.id === sig.id && props.activeTool === 'signature';
                    return (
                      <div
                        key={sig.id}
                        className={`p-2 rounded-md border flex items-center justify-between gap-2 bg-white dark:bg-[#171A21] ${
                          selected ? 'border-[#C8282B] ring-1 ring-[#C8282B]' : 'border-[#E4E6EB] dark:border-[#282D38]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            props.onSelectSignature(sig);
                            props.onSelectTool('signature');
                          }}
                          className="flex-1 text-left"
                        >
                          <img src={sig.dataUrl} alt={sig.label} className="h-9 object-contain" />
                          <div className="text-[10.5px] text-[#6E7485] mt-0.5 truncate">{sig.label}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => props.onDeleteSignature(sig.id)}
                          aria-label={tp('fsDeleteSig', { label: sig.label })}
                          className="p-1 text-[#6E7485] hover:text-[#C8282B]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                  <p className="text-[11px] text-[#6E7485] leading-relaxed">
                    {tp('fsPlaceHint')}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {section === 'forms' && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 gap-1 p-0.5 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-md">
              <button
                type="button"
                onClick={() => props.onFormModeChange('edit')}
                className={`py-1.5 text-[11.5px] font-medium rounded ${
                  props.formMode === 'edit' ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs' : 'text-[#6E7485]'
                }`}
              >
                {tp('formDesignMode')}
              </button>
              <button
                type="button"
                onClick={() => props.onFormModeChange('fill')}
                className={`py-1.5 text-[11.5px] font-medium rounded ${
                  props.formMode === 'fill' ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs' : 'text-[#6E7485]'
                }`}
              >
                {tp('formFillMode')}
              </button>
            </div>

            <div>
              <span className={labelCls}>{tp('formAddField')}</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['form-text', tp('formText')],
                    ['form-checkbox', tp('formCheckbox')],
                    ['form-radio', tp('formRadio')],
                    ['form-dropdown', tp('formDropdown')],
                    ['form-signature', tp('formSignature')],
                  ] as const
                ).map(([tool, lbl]) => (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => {
                      props.onFormModeChange('edit');
                      props.onSelectTool(tool);
                    }}
                    className={`h-8 px-2 text-[11.5px] font-medium rounded-md border transition-colors ${
                      props.activeTool === tool
                        ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21] text-[#374151] dark:text-[#CBD5E1]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            {props.selectedField && (
              <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[12px]">{tp('formFieldProps')}</span>
                  <button
                    type="button"
                    onClick={() => props.onDeleteFormField(props.selectedField!.id)}
                    className="text-[11.5px] text-[#C8282B] hover:underline"
                  >
                    {tp('rpDelete')}
                  </button>
                </div>
                <div>
                  <label htmlFor="fld-name" className={labelCls}>{tp('formFieldId')}</label>
                  <input
                    id="fld-name"
                    type="text"
                    value={props.selectedField.name}
                    onChange={(e) => props.onUpdateFormField(props.selectedField!.id, { name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="fld-label" className={labelCls}>{tp('formLabel')}</label>
                  <input
                    id="fld-label"
                    type="text"
                    value={props.selectedField.label}
                    onChange={(e) => props.onUpdateFormField(props.selectedField!.id, { label: e.target.value })}
                    className={inputCls}
                  />
                </div>
                {props.selectedField.type === 'dropdown' && (
                  <div>
                    <label htmlFor="fld-opts" className={labelCls}>{tp('formOptions')}</label>
                    <textarea
                      id="fld-opts"
                      rows={3}
                      value={(props.selectedField.options || []).join('\n')}
                      onChange={(e) =>
                        props.onUpdateFormField(props.selectedField!.id, {
                          options: e.target.value.split('\n').filter(Boolean),
                        })
                      }
                      className="w-full p-2 text-[12px] bg-white dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] rounded-md"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2">
              <button type="button" onClick={props.onExportFormJson} className={secondaryBtn}>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                {tp('formExportJson')}
              </button>
              <label className={`${secondaryBtn} cursor-pointer`}>
                {tp('formImportJson')}
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) props.onImportFormJson(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>
        )}

        {section === 'redact' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#525866] dark:text-[#A6ADBB] leading-relaxed">
              {tp('redactDesc')}
            </p>
            <button
              type="button"
              onClick={() => props.onSelectTool('redact')}
              className={secondaryBtn}
            >
              {tp('redactSelectTool')}
            </button>
            <div className="text-[12px] font-mono tabular-nums py-2 border-y border-[#E4E6EB] dark:border-[#282D38]">
              {tp('redactPending')}: {pendingRedactions.length}
            </div>
            <button
              type="button"
              disabled={busy || pendingRedactions.length === 0}
              onClick={() => runBusy(props.onApplyRedactions)}
              className={primaryBtn}
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              {busy ? tp('redactApplying') : tp('redactApply')}
            </button>
          </div>
        )}

        {section === 'protect' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                {te('rpSanitizeTitle')}
              </h3>
              <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
                {te('rpSanitizeDesc')}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => runBusy(props.onSanitizeMetadata)}
                className={secondaryBtn}
              >
                {te('rpSanitizeBtn')}
              </button>
            </div>

            <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2.5">
              <h3 className="flex items-center gap-1.5 font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                <Lock className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
                {te('encHeading')}
              </h3>
              <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
                {te('encDesc')}
              </p>
              <div>
                <label htmlFor="enc-user-pwd" className={labelCls}>{te('encUserPwd')}</label>
                <input
                  id="enc-user-pwd"
                  type="password"
                  value={encUserPwd}
                  onChange={(e) => {
                    setEncUserPwd(e.target.value);
                    setEncStatus(null);
                  }}
                  placeholder={te('encUserPwdPh')}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="enc-owner-pwd" className={labelCls}>{te('encOwnerPwd')}</label>
                <input
                  id="enc-owner-pwd"
                  type="password"
                  value={encOwnerPwd}
                  onChange={(e) => setEncOwnerPwd(e.target.value)}
                  placeholder={te('encOwnerPwdPh')}
                  className={inputCls}
                />
              </div>
              <label className="flex items-center gap-2 text-[12px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={encAllowPrint}
                  onChange={(e) => setEncAllowPrint(e.target.checked)}
                  className="accent-[#C8282B]"
                />
                {te('encAllowPrint')}
              </label>
              <label className="flex items-center gap-2 text-[12px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={encAllowCopy}
                  onChange={(e) => setEncAllowCopy(e.target.checked)}
                  className="accent-[#C8282B]"
                />
                {te('encAllowCopy')}
              </label>
              <button
                type="button"
                disabled={encBusy || !props.onEncryptAndDownload}
                onClick={async () => {
                  if (!props.onEncryptAndDownload) return;
                  if (!validateEncryptPassword(encUserPwd)) {
                    setEncStatus({ kind: 'err', text: te('encErrShort') });
                    return;
                  }
                  setEncBusy(true);
                  setEncStatus(null);
                  try {
                    await props.onEncryptAndDownload({
                      userPassword: encUserPwd,
                      ownerPassword: encOwnerPwd.trim() || undefined,
                      allowPrint: encAllowPrint,
                      allowCopy: encAllowCopy,
                    });
                    setEncStatus({ kind: 'ok', text: te('encDoneDownload') });
                    setEncUserPwd('');
                    setEncOwnerPwd('');
                  } catch (err) {
                    setEncStatus({
                      kind: 'err',
                      text: err instanceof Error ? err.message : 'Error',
                    });
                  } finally {
                    setEncBusy(false);
                  }
                }}
                className={primaryBtn}
              >
                {encBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {encBusy ? te('encBusy') : te('encBtnDownload')}
              </button>
              {encStatus && (
                <p
                  className={`text-[11.5px] leading-snug ${
                    encStatus.kind === 'ok'
                      ? 'text-[#16A34A] dark:text-[#4ADE80]'
                      : 'text-[#C8282B] dark:text-[#FF8A8C]'
                  }`}
                >
                  {encStatus.text}
                </p>
              )}
            </div>
          </div>
        )}

        {section === 'optimize' && (
          <div className="space-y-3">
            <div className="text-[12px] font-mono tabular-nums text-[#525866] dark:text-[#A6ADBB]">
              {tp('optCurrentSize')}: {formatBytes(doc.bytes.byteLength)}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[
                { key: 'print', label: tp('optPrint'), s: 1.8, q: 0.88 },
                { key: 'balanced', label: tp('optBalanced'), s: 1.25, q: 0.72 },
                { key: 'web', label: tp('optWeb'), s: 0.9, q: 0.55 },
              ].map((p) => (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => {
                    setCompressScale(p.s);
                    setCompressQuality(p.q);
                  }}
                  className={`py-1.5 text-[11.5px] font-medium rounded border ${
                    compressScale === p.s && compressQuality === p.q
                      ? 'border-[#C8282B] bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/15 dark:text-[#FF8A8C]'
                      : 'border-[#E4E6EB] dark:border-[#282D38] bg-white dark:bg-[#171A21]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div>
              <label htmlFor="opt-q" className={labelCls}>
                {tp('optQuality')} · <span className="font-mono tabular-nums">{Math.round(compressQuality * 100)}%</span>
              </label>
              <input
                id="opt-q"
                type="range"
                min={30}
                max={95}
                value={Math.round(compressQuality * 100)}
                onChange={(e) => setCompressQuality(Number(e.target.value) / 100)}
                className="w-full accent-[#C8282B]"
              />
            </div>
            <label className="flex items-center gap-2 text-[12px] cursor-pointer">
              <input
                type="checkbox"
                checked={compressGray}
                onChange={(e) => setCompressGray(e.target.checked)}
                className="accent-[#C8282B]"
              />
              {tp('optGrayscale')}
            </label>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                runBusy(async () => {
                  const newLen = await props.onCompressPdf(compressScale, compressQuality, compressGray);
                  setLastCompressedSize(newLen);
                })
              }
              className={primaryBtn}
            >
              {busy ? tp('optBusy') : tp('optBtn')}
            </button>
            {lastCompressedSize !== null && (
              <div className="text-[11.5px] font-mono tabular-nums text-[#16A34A] dark:text-[#4ADE80] pt-1">
                {tp('optNew')}: {formatBytes(lastCompressedSize)} (
                {computeCompressionSavings(doc.bytes.byteLength, lastCompressedSize).percentSaved >= 0
                  ? tp('optSaved', {
                      n: computeCompressionSavings(doc.bytes.byteLength, lastCompressedSize).percentSaved,
                    })
                  : tp('optCompact')}
                )
              </div>
            )}
          </div>
        )}

        {(section === 'preflight' || section === 'accessibility') && (
          <div className="space-y-3">
            <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
              {issues.map((issue) => {
                const pagesWithoutText = doc.pages.filter((p) => p.text.trim().length < 5);
                const pendingCount = doc.annotations.filter((a) => a.kind === 'redact' && !a.redactionApplied).length;
                let locTitle = issue.title;
                let locDetail = issue.detail;
                switch (issue.id) {
                  case 'meta-title':
                    locTitle = tp('pfTitleMissing');
                    locDetail = tp('pfTitleMissingDetail');
                    break;
                  case 'meta-title-ok':
                    locTitle = tp('pfTitleOk');
                    break;
                  case 'meta-lang':
                    locTitle = tp('pfLangMissing');
                    locDetail = tp('pfLangMissingDetail');
                    break;
                  case 'meta-author':
                    locTitle = tp('pfAuthorMissing');
                    locDetail = tp('pfAuthorMissingDetail');
                    break;
                  case 'ocr-missing':
                    locTitle = tp('pfLowText', { n: pagesWithoutText.length });
                    locDetail = tp('pfLowTextDetail', {
                      list: pagesWithoutText.map((p) => p.index + 1).join(', '),
                    });
                    break;
                  case 'ocr-ok':
                    locTitle = tp('pfTextOk');
                    locDetail = `${doc.pageCount}`;
                    break;
                  case 'bookmarks-missing':
                    locTitle = tp('pfNoBookmarks');
                    locDetail = tp('pfNoBookmarksDetail');
                    break;
                  case 'mixed-size':
                    locTitle = tp('pfMixedSizes');
                    locDetail = tp('pfMixedSizesDetail');
                    break;
                  case 'size-ok':
                    locTitle = tp('pfSizesOk');
                    break;
                  case 'pending-redact':
                    locTitle = tp('pfPendingRedact', { n: pendingCount });
                    locDetail = tp('pfPendingRedactDetail');
                    break;
                  case 'live-objects':
                    locTitle = tp('pfAnnotsInfo', {
                      a: doc.annotations.length,
                      f: doc.formFields.length,
                    });
                    locDetail = tp('pfAnnotsInfoDetail');
                    break;
                }
                return (
                <li key={issue.id} className="py-2.5 space-y-1">
                  <div className="flex items-start gap-2">
                    {issue.severity === 'ok' ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertTriangle
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          issue.severity === 'error' ? 'text-[#C8282B]' : 'text-[#D97706]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-[12px] text-[#14161A] dark:text-white">
                        {locTitle}
                      </div>
                      <p className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] leading-snug mt-0.5">
                        {locDetail}
                      </p>
                      {issue.fixAction && (
                        <button
                          type="button"
                          onClick={() => {
                            if (issue.fixAction === 'metadata') onChangeSection('metadata');
                            else if (issue.fixAction === 'flatten') runBusy(props.onFlattenPdf);
                            else if (issue.fixAction === 'bookmarks') props.onOpenAddBookmark();
                          }}
                          className="mt-1 text-[11px] font-semibold text-[#C8282B] dark:text-[#FF8A8C] hover:underline"
                        >
                          {tp('pfGoFix')}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
                );
              })}
            </ul>
            {section === 'preflight' && (
              <div className="pt-2 space-y-2 border-t border-[#E4E6EB] dark:border-[#282D38]">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runBusy(props.onFlattenPdf)}
                  className={secondaryBtn}
                >
                  {tp('pfFlatten')}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runBusy(props.onGrayscalePdf)}
                  className={secondaryBtn}
                >
                  {tp('pfGrayscale')}
                </button>
              </div>
            )}
          </div>
        )}

        {section === 'scan' && (
          <div className="space-y-4">
            {/* Real Client-Side OCR */}
            <div className="p-3 rounded-lg bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] space-y-2.5">
              <h3 className="flex items-center gap-1.5 font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                <ScanText className="w-3.5 h-3.5 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
                {te('ocrHeading')}
              </h3>
              <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
                {te('ocrDesc')}
              </p>
              <div>
                <label htmlFor="ocr-lang" className={labelCls}>{te('ocrLangLabel')}</label>
                <select
                  id="ocr-lang"
                  value={ocrLang}
                  onChange={(e) => setOcrLang(e.target.value)}
                  className={inputCls}
                >
                  {OCR_LANGUAGE_OPTIONS.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                disabled={ocrBusy || !props.pdfJsDoc}
                onClick={() => void handleRunOcr()}
                className={primaryBtn}
              >
                {ocrBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ScanText className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                {ocrBusy ? te('ocrBusy') : te('ocrRunBtn')}
              </button>
              {ocrStatus && (
                <p className="text-[11.5px] font-mono tabular-nums text-[#525866] dark:text-[#A6ADBB]">
                  {ocrStatus}
                </p>
              )}
              {ocrError && (
                <p className="text-[11.5px] text-[#C8282B] dark:text-[#FF8A8C]">{ocrError}</p>
              )}
              {ocrDoneChars !== null && ocrDoneChars > 0 && (
                <button
                  type="button"
                  onClick={() => void handleDownloadSearchablePdf()}
                  className={secondaryBtn}
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  {te('ocrSearchablePdfBtn')}
                </button>
              )}
            </div>

            <div className="pt-2 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-3">
              <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
                {te('rpScanDesc')}
              </p>
              <label className="flex items-center gap-2 text-[12px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.scanEnhance.grayscale}
                  onChange={(e) =>
                    props.onUpdateDoc({ scanEnhance: { ...doc.scanEnhance, grayscale: e.target.checked } })
                  }
                  className="accent-[#C8282B]"
                />
                {te('rpGrayscale')}
              </label>
              <label className="flex items-center gap-2 text-[12px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={doc.scanEnhance.highContrast}
                  onChange={(e) =>
                    props.onUpdateDoc({ scanEnhance: { ...doc.scanEnhance, highContrast: e.target.checked } })
                  }
                  className="accent-[#C8282B]"
                />
                {te('rpHighContrast')}
              </label>
              <div>
                <label htmlFor="scan-deskew" className={labelCls}>
                  {te('rpDeskew')} · <span className="font-mono tabular-nums">{doc.scanEnhance.deskewDeg}°</span>
                </label>
                <input
                  id="scan-deskew"
                  type="range"
                  min={-10}
                  max={10}
                  step={0.5}
                  value={doc.scanEnhance.deskewDeg}
                  onChange={(e) =>
                    props.onUpdateDoc({ scanEnhance: { ...doc.scanEnhance, deskewDeg: Number(e.target.value) } })
                  }
                  className="w-full accent-[#C8282B]"
                />
              </div>
              <div>
                <label htmlFor="scan-bright" className={labelCls}>
                  {te('rpBrightness')} · <span className="font-mono tabular-nums">{doc.scanEnhance.brightness}</span>
                </label>
                <input
                  id="scan-bright"
                  type="range"
                  min={-40}
                  max={40}
                  value={doc.scanEnhance.brightness}
                  onChange={(e) =>
                    props.onUpdateDoc({ scanEnhance: { ...doc.scanEnhance, brightness: Number(e.target.value) } })
                  }
                  className="w-full accent-[#C8282B]"
                />
              </div>
              <div>
                <label htmlFor="scan-thresh" className={labelCls}>
                  {te('rpThreshold')} · <span className="font-mono tabular-nums">{doc.scanEnhance.threshold === 0 ? te('rpOff') : doc.scanEnhance.threshold}</span>
                </label>
                <input
                  id="scan-thresh"
                  type="range"
                  min={0}
                  max={220}
                  step={10}
                  value={doc.scanEnhance.threshold}
                  onChange={(e) =>
                    props.onUpdateDoc({ scanEnhance: { ...doc.scanEnhance, threshold: Number(e.target.value) } })
                  }
                  className="w-full accent-[#C8282B]"
                />
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => runBusy(props.onExportEnhancedScan)}
                className={secondaryBtn}
              >
                {te('rpDownloadEnhanced')}
              </button>
              <button type="button" onClick={props.onExportText} className={secondaryBtn}>
                {te('rpDownloadTxt')}
              </button>
              <button
                type="button"
                onClick={() =>
                  props.onUpdateDoc({
                    scanEnhance: {
                      grayscale: false,
                      highContrast: false,
                      brightness: 0,
                      contrast: 0,
                      deskewDeg: 0,
                      threshold: 0,
                    },
                  })
                }
                className={secondaryBtn}
              >
                {te('rpResetFilters')}
              </button>
            </div>
          </div>
        )}

        {section === 'read-aloud' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#525866] dark:text-[#A6ADBB] leading-relaxed">
              {te('rpTtsDesc')}
            </p>
            <div>
              <label htmlFor="tts-voice" className={labelCls}>{te('rpVoice')}</label>
              <select
                id="tts-voice"
                value={selectedVoiceUri}
                onChange={(e) => setSelectedVoiceUri(e.target.value)}
                className={inputCls}
              >
                {voices.length === 0 ? (
                  <option value="">{te('rpDefaultVoice')}</option>
                ) : (
                  voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div>
              <label htmlFor="tts-rate" className={labelCls}>
                {te('rpRate')} · <span className="font-mono tabular-nums">{speechRate.toFixed(2)}x</span>
              </label>
              <input
                id="tts-rate"
                type="range"
                min={0.75}
                max={2}
                step={0.25}
                value={speechRate}
                onChange={(e) => setSpeechRate(Number(e.target.value))}
                className="w-full accent-[#C8282B]"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={handleSpeak} className={primaryBtn}>
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                {isSpeaking ? te('rpReRead') : te('rpRead')}
              </button>
              <button type="button" onClick={handleStopSpeak} className={secondaryBtn}>
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                {te('rpStop')}
              </button>
            </div>
          </div>
        )}

        {section === 'actions' && (
          <div className="space-y-3">
            <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
              {tp('actDesc')}
            </p>
            <div className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
              {props.actionPipelines.map((pipe) => {
                const pipeName =
                  pipe.id === 'contract-ready'
                    ? tp('pipeContractName')
                    : pipe.id === 'print-ready'
                      ? tp('pipePrintName')
                      : pipe.id === 'confidential-archive'
                        ? tp('pipeConfName')
                        : pipe.name;
                const pipeDesc =
                  pipe.id === 'contract-ready'
                    ? tp('pipeContractDesc')
                    : pipe.id === 'print-ready'
                      ? tp('pipePrintDesc')
                      : pipe.id === 'confidential-archive'
                        ? tp('pipeConfDesc')
                        : pipe.description;
                const stepLabel = (id: string, fallback: string) => {
                  switch (id) {
                    case 's1': return tp('pipeContractS1');
                    case 's2': return tp('pipeContractS2');
                    case 's3': return tp('pipeContractS3');
                    case 'p1': return tp('pipePrintS1');
                    case 'p2': return tp('pipePrintS2');
                    case 'p3': return tp('pipeContractS1');
                    case 'c1': return tp('pipeConfS1');
                    case 'c2': return tp('pipeConfS2');
                    case 'c3': return tp('pipeConfS3');
                    default: return fallback;
                  }
                };
                return (
                <div key={pipe.id} className="py-3 space-y-2">
                  <div>
                    <div className="font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                      {pipeName}
                    </div>
                    <p className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] leading-snug mt-0.5">
                      {pipeDesc}
                    </p>
                  </div>
                  <ul className="text-[11px] text-[#525866] dark:text-[#A6ADBB] space-y-0.5">
                    {pipe.steps
                      .filter((s) => s.enabled)
                      .map((s, i) => (
                        <li key={s.id}>
                          {i + 1}. {stepLabel(s.id, s.label)}
                        </li>
                      ))}
                  </ul>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runBusy(() => props.onRunActionPipeline({ ...pipe, name: pipeName }))}
                    className={secondaryBtn}
                  >
                    <Play className="w-3 h-3" aria-hidden="true" />
                    {tp('actRun')}
                  </button>
                </div>
                );
              })}
            </div>
          </div>
        )}
          </div>
        </aside>
      )}

      {/* Docked Acrobat-style Right Quick Tool Rail (desktop) */}
      <nav
        aria-label={tp('rpRailAria')}
        className="hidden lg:flex w-11 shrink-0 flex-col items-center gap-1 py-2 bg-white dark:bg-[#171A21] border-l border-[#E4E6EB] dark:border-[#282D38] overflow-y-auto no-scrollbar"
      >
        {RAIL_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          const localizedLabel = sectionTitles[item.id] || item.label;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(active ? 'none' : item.id)}
              aria-label={localizedLabel}
              aria-pressed={active}
              title={localizedLabel}
              className={`relative w-8 h-8 inline-flex items-center justify-center rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] ${
                active
                  ? 'bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/20 dark:text-[#FF8A8C]'
                  : 'text-[#6E7485] dark:text-[#7E8696] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute -left-[6px] top-1.5 bottom-1.5 w-[2px] bg-[#C8282B] dark:bg-[#E04346] rounded-r-full"
                />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
