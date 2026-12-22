import {
  ArrowRight,
  Circle,
  EyeOff,
  FileInput,
  Hand,
  Highlighter,
  ImagePlus,
  Link2,
  MessageSquarePlus,
  MousePointer2,
  PanelLeft,
  PanelRight,
  Pencil,
  PenTool,
  Printer,
  Redo2,
  Ruler,
  Search,
  Sparkles,
  Square,
  Stamp,
  Strikethrough,
  Type,
  Underline,
  Undo2,
} from 'lucide-react';
import type { ActiveTool, RightPanelSection } from '../types/pdf';
import { useI18n } from '../i18n';
import { usePanelI18n, type PanelKey } from '../i18n/panel';

interface ToolRibbonProps {
  activeTool: ActiveTool;
  onSelectTool: (tool: ActiveTool) => void;
  activePanel: RightPanelSection;
  onTogglePanel: (panel: RightPanelSection) => void;
  leftOpen: boolean;
  onToggleLeft: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  onPrint: () => void;
  onTriggerImageUpload: () => void;
}

const TOOL_GROUPS: Array<
  Array<{
    id: ActiveTool;
    labelKey: PanelKey;
    icon: typeof MousePointer2;
    shortcut?: string;
  }>
> = [
  [
    { id: 'select', labelKey: 'rbSelect', icon: MousePointer2, shortcut: 'V' },
    { id: 'hand', labelKey: 'rbHand', icon: Hand, shortcut: 'H' },
  ],
  [
    { id: 'text', labelKey: 'rbText', icon: Type, shortcut: 'T' },
    { id: 'link', labelKey: 'rbLink', icon: Link2 },
  ],
  [
    { id: 'highlight', labelKey: 'rbHighlight', icon: Highlighter, shortcut: 'M' },
    { id: 'underline', labelKey: 'rbUnderline', icon: Underline },
    { id: 'strikeout', labelKey: 'rbStrikeout', icon: Strikethrough },
    { id: 'note', labelKey: 'rbNote', icon: MessageSquarePlus, shortcut: 'N' },
  ],
  [
    { id: 'draw', labelKey: 'rbDraw', icon: Pencil, shortcut: 'D' },
    { id: 'rect', labelKey: 'rbRect', icon: Square },
    { id: 'ellipse', labelKey: 'rbEllipse', icon: Circle },
    { id: 'arrow', labelKey: 'rbArrow', icon: ArrowRight },
    { id: 'stamp', labelKey: 'rbStamp', icon: Stamp },
  ],
  [
    { id: 'measure', labelKey: 'rbMeasure', icon: Ruler },
    { id: 'redact', labelKey: 'rbRedact', icon: EyeOff, shortcut: 'R' },
  ],
];

export function ToolRibbon({
  activeTool,
  onSelectTool,
  activePanel,
  onTogglePanel,
  leftOpen,
  onToggleLeft,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  searchOpen,
  onToggleSearch,
  onPrint,
  onTriggerImageUpload,
}: ToolRibbonProps) {
  const { t } = useI18n();
  const { tp } = usePanelI18n();
  const iconBtn = (active = false) =>
    `inline-flex items-center justify-center w-8 h-8 rounded-md transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] ${
      active
        ? 'bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/20 dark:text-[#FF8A8C]'
        : 'text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white'
    }`;

  return (
    <div className="shrink-0 bg-[#FAFAFB] dark:bg-[#171A21] border-b border-[#E4E6EB] dark:border-[#282D38] px-3 py-1.5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar no-print">
      {/* Left: Sidebar toggle + Undo/Redo */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-label={tp('rbLeftPanelAria')}
          title={tp('rbLeftPanel')}
          className={iconBtn(leftOpen)}
        >
          <PanelLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <div className="w-px h-5 bg-[#E4E6EB] dark:bg-[#282D38] mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label={tp('rbUndo')}
          title={`${tp('rbUndo')} (⌘Z)`}
          className={`${iconBtn(false)} disabled:opacity-35`}
        >
          <Undo2 className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label={tp('rbRedo')}
          title={`${tp('rbRedo')} (⌘⇧Z)`}
          className={`${iconBtn(false)} disabled:opacity-35`}
        >
          <Redo2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Center: Grouped Editing & Annotation Tools (fits 1024px+ with zero overflow) */}
      <div
        role="toolbar"
        aria-label={tp('rbToolbarAria')}
        className="flex items-center gap-0.5 shrink-0"
      >
        {TOOL_GROUPS.map((group, gIdx) => (
          <div key={gIdx} className="flex items-center gap-0.5">
            {gIdx > 0 && (
              <div className="w-px h-5 bg-[#E4E6EB] dark:bg-[#282D38] mx-1" aria-hidden="true" />
            )}
            {group.map((tool) => {
              const Icon = tool.icon;
              const active = activeTool === tool.id;
              const label = tp(tool.labelKey);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    onSelectTool(tool.id);
                    if (tool.id === 'redact') onTogglePanel('redact');
                  }}
                  aria-label={label}
                  aria-pressed={active}
                  title={tool.shortcut ? `${label} (${tool.shortcut})` : label}
                  className={iconBtn(active)}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </button>
              );
            })}
            {gIdx === 1 && (
              <button
                type="button"
                onClick={onTriggerImageUpload}
                aria-label={tp('rbImage')}
                title={tp('rbImage')}
                className={iconBtn(false)}
              >
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        ))}

        <div className="w-px h-5 bg-[#E4E6EB] dark:bg-[#282D38] mx-1.5" aria-hidden="true" />

        <button
          type="button"
          onClick={() => onTogglePanel('fill-sign')}
          aria-label={t('ribbonSign')}
          title={t('ribbonSign')}
          className={`inline-flex items-center gap-1.5 h-8 px-2.5 text-[12px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
            activePanel === 'fill-sign'
              ? 'bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/20 dark:text-[#FF8A8C]'
              : 'text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white'
          }`}
        >
          <PenTool className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">{t('ribbonSign')}</span>
        </button>

        <button
          type="button"
          onClick={() => onTogglePanel('forms')}
          aria-label={t('ribbonForms')}
          title={t('ribbonForms')}
          className={`inline-flex items-center gap-1.5 h-8 px-2.5 text-[12px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
            activePanel === 'forms'
              ? 'bg-[#FDF2F2] text-[#C8282B] dark:bg-[#E04346]/20 dark:text-[#FF8A8C]'
              : 'text-[#525866] dark:text-[#A6ADBB] hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] hover:text-[#14161A] dark:hover:text-white'
          }`}
        >
          <FileInput className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden xl:inline">{t('ribbonForms')}</span>
        </button>
      </div>

      {/* Right: AI, Search, Print, Right Inspector Toggle */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onTogglePanel('ai')}
          aria-label={t('ribbonAiTooltip')}
          aria-pressed={activePanel === 'ai'}
          title={t('ribbonAiTooltip')}
          className={iconBtn(activePanel === 'ai')}
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onToggleSearch}
          aria-label={tp('rbSearchAria')}
          title={`${tp('rbSearch')} (⌘F)`}
          className={iconBtn(searchOpen)}
        >
          <Search className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onPrint}
          aria-label={tp('rbPrint')}
          title={`${tp('rbPrint')} (⌘P)`}
          className={iconBtn(false)}
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onTogglePanel(activePanel === 'none' ? 'properties' : 'none')}
          aria-label={tp('rbInspectorAria')}
          title={tp('rbInspector')}
          className={iconBtn(activePanel !== 'none')}
        >
          <PanelRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
