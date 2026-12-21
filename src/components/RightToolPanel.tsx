import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Droplets,
  EyeOff,
  FileInput,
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
}

const COLOR_SWATCHES = ['#14161A', '#C8282B', '#2563EB', '#16A34A', '#F59E0B', '#D946EF', '#0891B2'];
const STAMP_PRESETS = ['ONAYLANDI', 'REDDEDİLDİ', 'TASLAK', 'GİZLİ', 'ACİL', 'İNCELENDİ', 'ÖDENDİ', 'KESİN'];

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

export function RightToolPanel(props: RightToolPanelProps) {
  const { t } = useI18n();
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
  const [protectPwd, setProtectPwd] = useState('');
  const [protectNote, setProtectNote] = useState('');
  const [customStamp, setCustomStamp] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      const tr = list.find((v) => v.lang.toLowerCase().startsWith('tr'));
      if (tr && !selectedVoiceUri) setSelectedVoiceUri(tr.voiceURI);
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [selectedVoiceUri]);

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
    else utter.lang = 'tr-TR';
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
          aria-label="Araç ayar paneli"
          className="fixed inset-y-0 right-0 z-40 lg:static w-[292px] max-w-[90vw] shrink-0 bg-[#FAFAFB] dark:bg-[#14171D] border-l border-[#E4E6EB] dark:border-[#282D38] shadow-xl lg:shadow-none flex flex-col overflow-hidden"
        >
          {/* Panel header */}
          <div className="px-4 h-11 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
            <h2 className="text-[13px] font-semibold text-[#14161A] dark:text-[#F1F3F6] truncate">
              {section === 'ai' ? t('aiPanelTitle') : SECTION_TITLES[section]}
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
              {SECTION_GROUPS.map((group) => (
                <optgroup key={group.label} label={group.label}>
                  {group.items.map((qs) => (
                    <option key={qs.id} value={qs.id}>
                      {qs.id === 'ai' ? t('aiPanelTitle') : qs.label}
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
              <span className={labelCls}>Renk</span>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_SWATCHES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Renk ${c}`}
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
                Çizgi Kalınlığı · <span className="font-mono tabular-nums">{props.toolStrokeWidth}px</span>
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
                Yazı Boyutu · <span className="font-mono tabular-nums">{props.toolFontSize}pt</span>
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
              <span className={labelCls}>Damga Şablonları</span>
              <div className="grid grid-cols-2 gap-1.5">
                {STAMP_PRESETS.map((lbl) => (
                  <button
                    key={lbl}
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
                ))}
              </div>
              <div className="flex gap-1.5 mt-2">
                <input
                  type="text"
                  value={customStamp}
                  onChange={(e) => setCustomStamp(e.target.value)}
                  placeholder="Özel damga metni..."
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
                  Seç
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="measure-unit" className={labelCls}>
                Ölçüm Birimi
              </label>
              <select
                id="measure-unit"
                value={props.measureUnit}
                onChange={(e) => props.onMeasureUnitChange(e.target.value as 'mm' | 'cm' | 'in' | 'pt')}
                className={inputCls}
              >
                <option value="mm">Milimetre (mm)</option>
                <option value="cm">Santimetre (cm)</option>
                <option value="in">İnç (in)</option>
                <option value="pt">Punto (pt)</option>
              </select>
            </div>

            {props.selectedAnnot && (
              <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-[#14161A] dark:text-white">
                    Seçili Öğe ({props.selectedAnnot.kind})
                  </span>
                  <button
                    type="button"
                    onClick={() => props.onDeleteAnnotation(props.selectedAnnot!.id)}
                    aria-label="Seçili öğeyi sil"
                    className="text-[#C8282B] hover:underline inline-flex items-center gap-1 text-[11.5px]"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    Sil
                  </button>
                </div>
                {props.selectedAnnot.kind === 'link' && (
                  <>
                    <div>
                      <label htmlFor="link-url" className={labelCls}>Web Bağlantısı (URL)</label>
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
                      <label htmlFor="link-page" className={labelCls}>veya Sayfa İçi Hedef</label>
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
                    Genişlik · <span className="font-mono tabular-nums">{Math.round(props.selectedAnnot.width * 100)}%</span>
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
              Filigranı etkinleştir
            </label>
            <div>
              <label htmlFor="wm-text" className={labelCls}>Metin</label>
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
              <label htmlFor="wm-pos" className={labelCls}>Yerleşim</label>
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
                <option value="center">Ortala</option>
                <option value="top">Üst Bölüm</option>
                <option value="bottom">Alt Bölüm</option>
                <option value="tile">Döşe (Tekrarlı)</option>
              </select>
            </div>
            <div>
              <label htmlFor="wm-opacity" className={labelCls}>
                Opaklık · <span className="font-mono tabular-nums">%{Math.round(doc.watermark.opacity * 100)}</span>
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
                Açı · <span className="font-mono tabular-nums">{doc.watermark.rotation}°</span>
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
              <label htmlFor="wm-range" className={labelCls}>Sayfa Aralığı (boş = tümü)</label>
              <input
                id="wm-range"
                type="text"
                placeholder="örn. 1-2, 4"
                value={doc.watermark.pageRange}
                onChange={(e) =>
                  props.onUpdateDoc({ watermark: { ...doc.watermark, pageRange: e.target.value } })
                }
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="wm-color" className={labelCls}>Renk</label>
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
              Üstbilgi ve altbilgiyi etkinleştir
            </label>
            <p className="text-[11px] text-[#6E7485] dark:text-[#7E8696] leading-relaxed">
              Değişkenler: <span className="font-mono">{'{sayfa}'}</span>,{' '}
              <span className="font-mono">{'{toplam}'}</span>,{' '}
              <span className="font-mono">{'{tarih}'}</span>,{' '}
              <span className="font-mono">{'{dosya}'}</span>
            </p>
            {(
              [
                ['headerLeft', 'Üstbilgi Sol'],
                ['headerCenter', 'Üstbilgi Orta'],
                ['headerRight', 'Üstbilgi Sağ'],
                ['footerLeft', 'Altbilgi Sol'],
                ['footerCenter', 'Altbilgi Orta'],
                ['footerRight', 'Altbilgi Sağ'],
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
              Bates numaralandırmayı göster
            </label>
            <div className="text-[11.5px] font-mono tabular-nums text-[#C8282B] dark:text-[#FF8A8C] py-1.5 border-y border-[#E4E6EB] dark:border-[#282D38]">
              Önizleme: {formatBatesNumber(doc.bates, 0)} → {formatBatesNumber(doc.bates, Math.max(0, doc.pageCount - 1))}
            </div>
            <div>
              <label htmlFor="bates-prefix" className={labelCls}>Önek (Prefix)</label>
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
                <label htmlFor="bates-start" className={labelCls}>Başlangıç</label>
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
                <label htmlFor="bates-digits" className={labelCls}>Hane Sayısı</label>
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
              <label htmlFor="bates-pos" className={labelCls}>Konum</label>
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
                <option value="bottom-right">Sağ Alt</option>
                <option value="bottom-left">Sol Alt</option>
                <option value="top-right">Sağ Üst</option>
                <option value="top-left">Sol Üst</option>
              </select>
            </div>
          </div>
        )}

        {section === 'crop' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#525866] dark:text-[#A6ADBB] leading-relaxed">
              Kırmızı kesikli çerçeve canlı önizlemedir; PDF Kaydet sırasında CropBox olarak uygulanır.
            </p>
            {(
              [
                ['topMm', 'Üst (mm)'],
                ['rightMm', 'Sağ (mm)'],
                ['bottomMm', 'Alt (mm)'],
                ['leftMm', 'Sol (mm)'],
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
              Kırpmayı Sıfırla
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
              Arka plan tonunu etkinleştir
            </label>
            <div className="flex gap-2">
              {['#FAF6EE', '#F1F5F9', '#FEF3C7', '#ECFDF5', '#EFF6FF'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => props.onUpdateDoc({ background: { ...doc.background, color: c, enabled: true } })}
                  className="w-7 h-7 rounded border border-[#CBD5E1]"
                  style={{ backgroundColor: c }}
                  aria-label={`Ton ${c}`}
                />
              ))}
            </div>
            <div>
              <label htmlFor="bg-op" className={labelCls}>
                Yoğunluk · <span className="font-mono tabular-nums">%{Math.round(doc.background.opacity * 100)}</span>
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
                ['title', 'Başlık'],
                ['author', 'Yazar'],
                ['subject', 'Konu'],
                ['keywords', 'Anahtar Kelimeler (virgülle)'],
                ['language', 'Dil Kodu'],
                ['creator', 'Oluşturan'],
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
              <div>Sayfa: {doc.pageCount}</div>
              <div>Boyut: {formatBytes(doc.bytes.byteLength)}</div>
              <div>
                Ölçü: {Math.round((doc.pages[0]?.widthPt || 595) * 0.352778)} ×{' '}
                {Math.round((doc.pages[0]?.heightPt || 842) * 0.352778)} mm
              </div>
            </div>
          </div>
        )}

        {section === 'fill-sign' && (
          <div className="space-y-4">
            <div>
              <span className={labelCls}>Hızlı Doldurma Araçları</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['fill-text', 'Metin Yaz'],
                    ['fill-check', 'Onay (✓)'],
                    ['fill-cross', 'Çarpı (✕)'],
                    ['fill-dot', 'Nokta (•)'],
                    ['fill-date', 'Bugünün Tarihi'],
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
                  Kayıtlı İmzalarım
                </span>
                <button
                  type="button"
                  onClick={props.onOpenSignatureModal}
                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#C8282B] dark:text-[#FF8A8C] hover:underline"
                >
                  <Plus className="w-3 h-3" aria-hidden="true" />
                  Yeni İmza
                </button>
              </div>

              {props.signatures.length === 0 ? (
                <button
                  type="button"
                  onClick={props.onOpenSignatureModal}
                  className={primaryBtn}
                >
                  İlk İmzanızı Oluşturun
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
                          aria-label={`${sig.label} imzasını sil`}
                          className="p-1 text-[#6E7485] hover:text-[#C8282B]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                  <p className="text-[11px] text-[#6E7485] leading-relaxed">
                    İmzanızı seçtikten sonra sayfada istediğiniz yere tıklayarak yerleştirin.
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
                Tasarım Modu
              </button>
              <button
                type="button"
                onClick={() => props.onFormModeChange('fill')}
                className={`py-1.5 text-[11.5px] font-medium rounded ${
                  props.formMode === 'fill' ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs' : 'text-[#6E7485]'
                }`}
              >
                Doldurma Modu
              </button>
            </div>

            <div>
              <span className={labelCls}>Sayfaya AcroForm Alanı Ekle</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    ['form-text', 'Metin Kutusu'],
                    ['form-checkbox', 'Onay Kutusu'],
                    ['form-radio', 'Radyo Düğmesi'],
                    ['form-dropdown', 'Açılır Liste'],
                    ['form-signature', 'İmza Alanı'],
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
                  <span className="font-semibold text-[12px]">Alan Özellikleri</span>
                  <button
                    type="button"
                    onClick={() => props.onDeleteFormField(props.selectedField!.id)}
                    className="text-[11.5px] text-[#C8282B] hover:underline"
                  >
                    Sil
                  </button>
                </div>
                <div>
                  <label htmlFor="fld-name" className={labelCls}>Alan Kimliği</label>
                  <input
                    id="fld-name"
                    type="text"
                    value={props.selectedField.name}
                    onChange={(e) => props.onUpdateFormField(props.selectedField!.id, { name: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="fld-label" className={labelCls}>Etiket</label>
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
                    <label htmlFor="fld-opts" className={labelCls}>Seçenekler (her satırda bir)</label>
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
                Form Verisini JSON İndir
              </button>
              <label className={`${secondaryBtn} cursor-pointer`}>
                JSON Verisi İçe Aktar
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
              Hassas metin veya görsel alanların üzerini çizerek sansür işaretleri oluşturun. Uygulandığında içerik kalıcı olarak siyah katmana gömülür ve geri alınamaz.
            </p>
            <button
              type="button"
              onClick={() => props.onSelectTool('redact')}
              className={secondaryBtn}
            >
              Sansür Kutu Aracını Seç
            </button>
            <div className="text-[12px] font-mono tabular-nums py-2 border-y border-[#E4E6EB] dark:border-[#282D38]">
              Bekleyen işaret: {pendingRedactions.length}
            </div>
            <button
              type="button"
              disabled={busy || pendingRedactions.length === 0}
              onClick={() => runBusy(props.onApplyRedactions)}
              className={primaryBtn}
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              {busy ? 'Uygulanıyor...' : 'Sansürleri Kalıcı Uygula'}
            </button>
          </div>
        )}

        {section === 'protect' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                Belgeyi Temizle (Sanitize)
              </h3>
              <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
                Yazar, başlık, anahtar kelime ve oluşturucu üstverilerini tek tıkla sıfırlar.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => runBusy(props.onSanitizeMetadata)}
                className={secondaryBtn}
              >
                Gizli Üstverileri Temizle
              </button>
            </div>

            <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2">
              <h3 className="font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                Parola ve İzin Politikası
              </h3>
              <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
                Parolalı PDF dosyalarını doğrudan açabilirsiniz. Standart AES-256 PDF şifrelemeli kaydetme, yerel macOS sürümünde (Tauri/CorePDF) etkinleşir.
              </p>
              <input
                type="password"
                value={protectPwd}
                onChange={(e) => setProtectPwd(e.target.value)}
                placeholder="Politika notu / parola taslağı"
                className={inputCls}
              />
              <button
                type="button"
                onClick={() =>
                  setProtectNote(
                    protectPwd.trim()
                      ? 'Parola politikası belge oturumu için kaydedildi; tam AES-256 şifreleme için macOS yerel dışa aktarımını kullanın.'
                      : 'Lütfen bir parola taslağı girin.'
                  )
                }
                className={secondaryBtn}
              >
                Politikayı Kaydet
              </button>
              {protectNote && (
                <p className="text-[11.5px] text-[#525866] dark:text-[#A6ADBB] leading-snug">
                  {protectNote}
                </p>
              )}
            </div>
          </div>
        )}

        {section === 'optimize' && (
          <div className="space-y-3">
            <div className="text-[12px] font-mono tabular-nums text-[#525866] dark:text-[#A6ADBB]">
              Mevcut boyut: {formatBytes(doc.bytes.byteLength)}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {[
                { label: 'Baskı', s: 1.8, q: 0.88 },
                { label: 'Dengeli', s: 1.25, q: 0.72 },
                { label: 'Web', s: 0.9, q: 0.55 },
              ].map((p) => (
                <button
                  key={p.label}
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
                Görsel Kalitesi · <span className="font-mono tabular-nums">%{Math.round(compressQuality * 100)}</span>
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
              Gri tonlamaya çevir (ek tasarruf)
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
              {busy ? 'Optimize ediliyor...' : 'Optimize Et ve İndir'}
            </button>
            {lastCompressedSize !== null && (
              <div className="text-[11.5px] font-mono tabular-nums text-[#16A34A] dark:text-[#4ADE80] pt-1">
                Yeni: {formatBytes(lastCompressedSize)} (
                {computeCompressionSavings(doc.bytes.byteLength, lastCompressedSize).percentSaved >= 0
                  ? `%${computeCompressionSavings(doc.bytes.byteLength, lastCompressedSize).percentSaved} tasarruf`
                  : 'zaten kompakt'}
                )
              </div>
            )}
          </div>
        )}

        {(section === 'preflight' || section === 'accessibility') && (
          <div className="space-y-3">
            <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
              {issues.map((issue) => (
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
                        {issue.title}
                      </div>
                      <p className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] leading-snug mt-0.5">
                        {issue.detail}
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
                          Düzeltmeye Git
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            {section === 'preflight' && (
              <div className="pt-2 space-y-2 border-t border-[#E4E6EB] dark:border-[#282D38]">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runBusy(props.onFlattenPdf)}
                  className={secondaryBtn}
                >
                  Tüm Katmanları Düzleştir (Flatten)
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runBusy(props.onGrayscalePdf)}
                  className={secondaryBtn}
                >
                  Gri Tonlama Baskı PDF İndir
                </button>
              </div>
            )}
          </div>
        )}

        {section === 'scan' && (
          <div className="space-y-3">
            <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
              Taranmış sayfaların eğriliğini düzeltin, kontrastı artırın veya siyah-beyaz belge moduna geçin.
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
              Gri tonlama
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
              Belge netleştirme (yüksek kontrast)
            </label>
            <div>
              <label htmlFor="scan-deskew" className={labelCls}>
                Eğrilik Düzeltme · <span className="font-mono tabular-nums">{doc.scanEnhance.deskewDeg}°</span>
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
                Parlaklık · <span className="font-mono tabular-nums">{doc.scanEnhance.brightness}</span>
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
                Siyah-Beyaz Eşiği · <span className="font-mono tabular-nums">{doc.scanEnhance.threshold === 0 ? 'Kapalı' : doc.scanEnhance.threshold}</span>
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
              className={primaryBtn}
            >
              İyileştirilmiş PDF İndir
            </button>
            <button type="button" onClick={props.onExportText} className={secondaryBtn}>
              Çıkarılan Metni TXT İndir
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
              Filtreleri Sıfırla
            </button>
          </div>
        )}

        {section === 'read-aloud' && (
          <div className="space-y-3">
            <p className="text-[12px] text-[#525866] dark:text-[#A6ADBB] leading-relaxed">
              Belgeden çıkarılan metni sisteminizin ses sentezleyicisi ile sesli dinleyin.
            </p>
            <div>
              <label htmlFor="tts-voice" className={labelCls}>Ses</label>
              <select
                id="tts-voice"
                value={selectedVoiceUri}
                onChange={(e) => setSelectedVoiceUri(e.target.value)}
                className={inputCls}
              >
                {voices.length === 0 ? (
                  <option value="">Varsayılan sistem sesi</option>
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
                Hız · <span className="font-mono tabular-nums">{speechRate.toFixed(2)}x</span>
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
                {isSpeaking ? 'Yeniden Oku' : 'Oku'}
              </button>
              <button type="button" onClick={handleStopSpeak} className={secondaryBtn}>
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                Durdur
              </button>
            </div>
          </div>
        )}

        {section === 'actions' && (
          <div className="space-y-3">
            <p className="text-[11.5px] text-[#6E7485] leading-relaxed">
              Tekrarlayan belge işlemlerini tek tıkla aktif belgeye uygulayın.
            </p>
            <div className="divide-y divide-[#E4E6EB] dark:divide-[#282D38]">
              {props.actionPipelines.map((pipe) => (
                <div key={pipe.id} className="py-3 space-y-2">
                  <div>
                    <div className="font-semibold text-[12.5px] text-[#14161A] dark:text-white">
                      {pipe.name}
                    </div>
                    <p className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] leading-snug mt-0.5">
                      {pipe.description}
                    </p>
                  </div>
                  <ul className="text-[11px] text-[#525866] dark:text-[#A6ADBB] space-y-0.5">
                    {pipe.steps
                      .filter((s) => s.enabled)
                      .map((s, i) => (
                        <li key={s.id}>
                          {i + 1}. {s.label}
                        </li>
                      ))}
                  </ul>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => runBusy(() => props.onRunActionPipeline(pipe))}
                    className={secondaryBtn}
                  >
                    <Play className="w-3 h-3" aria-hidden="true" />
                    Akışı Çalıştır
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
          </div>
        </aside>
      )}

      {/* Docked Acrobat-style Right Quick Tool Rail (desktop) */}
      <nav
        aria-label="Hızlı araç şeridi"
        className="hidden lg:flex w-11 shrink-0 flex-col items-center gap-1 py-2 bg-white dark:bg-[#171A21] border-l border-[#E4E6EB] dark:border-[#282D38] overflow-y-auto no-scrollbar"
      >
        {RAIL_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeSection(active ? 'none' : item.id)}
              aria-label={item.label}
              aria-pressed={active}
              title={item.label}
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
