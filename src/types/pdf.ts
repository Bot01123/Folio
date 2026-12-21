export interface UserProfile {
  fullName: string;
}

export type WorkspaceView = 'editor' | 'home' | 'tools' | 'organize' | 'combine' | 'compare';

export type LeftSidebarTab = 'thumbnails' | 'bookmarks' | 'comments' | 'attachments';

export type PageViewMode = 'continuous' | 'single' | 'two-page';

export type ActiveTool =
  | 'select'
  | 'hand'
  | 'text'
  | 'image'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'link'
  | 'highlight'
  | 'underline'
  | 'strikeout'
  | 'note'
  | 'draw'
  | 'stamp'
  | 'measure'
  | 'fill-text'
  | 'fill-check'
  | 'fill-cross'
  | 'fill-dot'
  | 'fill-date'
  | 'signature'
  | 'form-text'
  | 'form-checkbox'
  | 'form-radio'
  | 'form-dropdown'
  | 'form-signature'
  | 'redact';

export type RightPanelSection =
  | 'none'
  | 'properties'
  | 'watermark'
  | 'header-footer'
  | 'bates'
  | 'crop'
  | 'background'
  | 'metadata'
  | 'fill-sign'
  | 'forms'
  | 'redact'
  | 'protect'
  | 'optimize'
  | 'preflight'
  | 'scan'
  | 'accessibility'
  | 'read-aloud'
  | 'actions'
  | 'export'
  | 'ai';

export type AnnotationKind =
  | 'text'
  | 'image'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'link'
  | 'highlight'
  | 'underline'
  | 'strikeout'
  | 'note'
  | 'draw'
  | 'stamp'
  | 'measure'
  | 'signature'
  | 'fill-check'
  | 'fill-cross'
  | 'fill-dot'
  | 'redact';

export interface DrawPoint {
  x: number; // normalized 0..1 relative to page width
  y: number; // normalized 0..1 relative to page height
}

export interface PdfAnnotation {
  id: string;
  pageIndex: number; // 0-based
  kind: AnnotationKind;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number; // normalized 0..1
  height: number; // normalized 0..1
  text?: string;
  color: string;
  fillColor?: string;
  strokeWidth?: number;
  fontSize?: number;
  fontFamily?: string;
  bold?: boolean;
  italic?: boolean;
  opacity?: number;
  imageDataUrl?: string;
  points?: DrawPoint[]; // for draw, line, arrow, measure
  author?: string;
  createdAt: string;
  resolved?: boolean;
  linkUrl?: string;
  linkTargetPage?: number; // 1-based
  stampLabel?: string;
  stampSubtext?: string;
  redactionApplied?: boolean;
  signerName?: string;
  measureUnit?: 'mm' | 'cm' | 'in' | 'pt';
  measureScale?: number; // real units per PDF point (default 0.352778 mm/pt)
  replies?: Array<{ id: string; author: string; text: string; createdAt: string }>;
}

export type FormFieldType = 'text' | 'checkbox' | 'radio' | 'dropdown' | 'signature';

export interface FormField {
  id: string;
  pageIndex: number;
  type: FormFieldType;
  name: string;
  label: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number;
  height: number;
  value: string;
  checked?: boolean;
  options?: string[];
  required?: boolean;
  readOnly?: boolean;
  multiline?: boolean;
  fontSize?: number;
  radioGroup?: string;
  placeholder?: string;
}

export interface WatermarkConfig {
  enabled: boolean;
  text: string;
  color: string;
  opacity: number; // 0..1
  fontSize: number;
  rotation: number; // degrees
  pageRange: string; // e.g. "" for all, or "1-3"
  position: 'center' | 'top' | 'bottom' | 'tile';
}

export interface HeaderFooterConfig {
  enabled: boolean;
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  fontSize: number;
  color: string;
  marginPt: number;
  pageRange: string;
}

export interface BatesConfig {
  enabled: boolean;
  prefix: string;
  suffix: string;
  startNumber: number;
  digits: number;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  fontSize: number;
  color: string;
}

export interface CropConfig {
  topMm: number;
  rightMm: number;
  bottomMm: number;
  leftMm: number;
  applyToAll: boolean;
}

export interface BackgroundConfig {
  enabled: boolean;
  color: string;
  opacity: number;
}

export interface ScanEnhanceConfig {
  grayscale: boolean;
  highContrast: boolean;
  brightness: number; // -50..50
  contrast: number; // -50..50
  deskewDeg: number; // -10..10
  threshold: number; // 0 (off) or 80..220
}

export interface DocumentMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  language: string;
}

export interface DocumentBookmark {
  id: string;
  title: string;
  pageIndex: number; // 0-based
  source: 'pdf' | 'user';
}

export interface DocumentAttachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string;
  addedAt: string;
}

export interface PageInfo {
  index: number;
  widthPt: number;
  heightPt: number;
  rotation: number;
  text: string;
}

export interface PdfTabDocument {
  id: string;
  name: string;
  bytes: Uint8Array;
  originalBytesLength: number;
  pageCount: number;
  pages: PageInfo[];
  metadata: DocumentMetadata;
  bookmarks: DocumentBookmark[];
  attachments: DocumentAttachment[];
  annotations: PdfAnnotation[];
  formFields: FormField[];
  watermark: WatermarkConfig;
  headerFooter: HeaderFooterConfig;
  bates: BatesConfig;
  crop: CropConfig;
  background: BackgroundConfig;
  scanEnhance: ScanEnhanceConfig;
  isModified: boolean;
  lastModified: string;
  password?: string;
}

export interface SavedSignature {
  id: string;
  label: string;
  kind: 'draw' | 'type' | 'upload';
  dataUrl: string;
  isInitial?: boolean;
  createdAt: string;
}

export interface RecentDocEntry {
  id: string;
  name: string;
  pageCount: number;
  sizeBytes: number;
  lastOpened: string;
  author?: string;
  sampleId?: string;
}

export interface ActionStep {
  id: string;
  type:
    | 'watermark'
    | 'header-footer'
    | 'bates'
    | 'sanitize'
    | 'rotate-all'
    | 'grayscale'
    | 'flatten'
    | 'set-metadata';
  enabled: boolean;
  label: string;
  param?: string;
}

export interface ActionPipeline {
  id: string;
  name: string;
  description: string;
  steps: ActionStep[];
}

export interface SearchResult {
  pageIndex: number;
  matchIndex: number;
  snippet: string;
  query: string;
  x?: number; // normalized
  y?: number;
  width?: number;
  height?: number;
}

export interface DiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
  leftLine?: number;
  rightLine?: number;
}

export interface PreflightIssue {
  id: string;
  severity: 'ok' | 'warning' | 'error';
  category: string;
  title: string;
  detail: string;
  fixAction?: 'metadata' | 'flatten' | 'sanitize' | 'bookmarks' | 'grayscale';
}

export interface ToolCatalogItem {
  id: string;
  label: string;
  category:
    | 'Düzenle'
    | 'Sayfalar'
    | 'İmzala ve Formlar'
    | 'Yorum ve İncele'
    | 'Koru ve Sansürle'
    | 'Birleştir ve Karşılaştır'
    | 'Dışa Aktar ve Dönüştür'
    | 'Baskı, Erişilebilirlik ve Otomasyon';
  description: string;
  keywords: string[];
  shortcut?: string;
  actionType: 'tool' | 'panel' | 'view' | 'modal';
  target: string;
  iconName: string;
}

export interface HistorySnapshot {
  annotations: PdfAnnotation[];
  formFields: FormField[];
}

export type DefaultHandlerStatus = 'unset' | 'granted' | 'dismissed';

export type AppLanguage = 'tr' | 'en' | 'es' | 'zh' | 'fr' | 'de' | 'pt' | 'ja' | 'ru';

export interface AppPreferences {
  aiEnabled: boolean;
  spellCheckEnabled: boolean;
  defaultPdfHandlerStatus: DefaultHandlerStatus;
  language: AppLanguage;
}

export type SpellIssueKind = 'spelling' | 'spacing' | 'grammar' | 'punctuation' | 'duplicate';

export interface SpellIssue {
  id: string;
  start: number;
  end: number;
  wrong: string;
  suggestion: string;
  reason: string;
  kind: SpellIssueKind;
  source: 'local' | 'ai';
}

export type AiWriteMode = 'draft' | 'formal' | 'summarize' | 'expand' | 'simplify' | 'rewrite';

