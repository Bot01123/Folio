import { useMemo, useState } from 'react';
import {
  Accessibility,
  Crop,
  Download,
  Droplets,
  EyeOff,
  FileInput,
  FilePlus2,
  Files,
  GitCompareArrows,
  Hash,
  Highlighter,
  ImagePlus,
  Info,
  LayoutGrid,
  Link2,
  MessageSquarePlus,
  Minimize2,
  PaintBucket,
  PanelTop,
  PenTool,
  Pencil,
  Printer,
  Ruler,
  ScanText,
  Scissors,
  Search,
  Shapes,
  ShieldCheck,
  Stamp,
  Type,
  Underline,
  Volume2,
  Workflow,
} from 'lucide-react';
import type { ToolCatalogItem } from '../types/pdf';
import { TOOL_CATALOG, TOOL_CATEGORIES } from '../utils/toolCatalog';
import { normalizeForSearch } from '../utils/pdfMath';
import { useExtraI18n } from '../i18n/extra';
import { useToolCatalogI18n } from '../i18n/catalog';

const ICON_MAP: Record<string, typeof Type> = {
  Type,
  ImagePlus,
  Link2,
  Droplets,
  PanelTop,
  Hash,
  Crop,
  PaintBucket,
  Info,
  LayoutGrid,
  Scissors,
  FilePlus2,
  PenTool,
  Signature: PenTool,
  FileInput,
  Highlighter,
  Underline,
  MessageSquarePlus,
  Pencil,
  Shapes,
  Stamp,
  Ruler,
  EyeOff,
  ShieldCheck,
  Files,
  GitCompareArrows,
  Download,
  Minimize2,
  ScanText,
  Printer,
  Accessibility,
  Volume2,
  Workflow,
};

interface AllToolsViewProps {
  onLaunchTool: (item: ToolCatalogItem) => void;
}

export function AllToolsView({ onLaunchTool }: AllToolsViewProps) {
  const { te } = useExtraI18n();
  const { getCategoryLabel: getCatI18n, getItemLabel, getItemDescription } = useToolCatalogI18n();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | ToolCatalogItem['category']>('all');

  const getCategoryLabel = (cat: ToolCatalogItem['category'], short = false): string => {
    if (cat === 'Baskı, Erişilebilirlik ve Otomasyon' && short) {
      return te('catPrintAutoShort');
    }
    return getCatI18n(cat);
  };

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query.trim());
    return TOOL_CATALOG.filter((item) => {
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      if (!q) return true;
      const hay = normalizeForSearch(
        `${item.label} ${item.description} ${getItemLabel(item)} ${getItemDescription(item)} ${getCatI18n(item.category)} ${item.category} ${item.keywords.join(' ')}`
      );
      return hay.includes(q);
    });
  }, [query, selectedCategory, getItemLabel, getItemDescription, getCatI18n]);

  const categoriesToRender =
    selectedCategory === 'all' ? TOOL_CATEGORIES : [selectedCategory];

  return (
    <main className="flex-1 overflow-y-auto bg-[#F3F4F6] dark:bg-[#0F1115]">
      <div className="max-w-[1180px] mx-auto px-6 md:px-10 py-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="font-display text-[28px] font-bold tracking-tight text-[#14161A] dark:text-[#F1F3F6]">
              {te('allToolsTitle')}
            </h1>
            <p className="text-[14px] text-[#525866] dark:text-[#A6ADBB]">
              {te('allToolsSubtitle', { count: TOOL_CATALOG.length })}
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#6E7485] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={te('allToolsSearchPh')}
              aria-label={te('allToolsSearchPh')}
              className="w-full h-9 pl-9 pr-3 text-[13px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-md text-[#14161A] dark:text-[#F1F3F6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
            />
          </div>
        </div>

        {/* Category filter bar */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E4E6EB] dark:border-[#282D38] pb-3 no-scrollbar">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              selectedCategory === 'all'
                ? 'bg-[#14161A] text-white dark:bg-[#F1F3F6] dark:text-[#14161A]'
                : 'text-[#525866] dark:text-[#A6ADBB] hover:bg-white dark:hover:bg-[#171A21]'
            }`}
          >
            {te('allToolsAll')}
          </button>
          {TOOL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-[#14161A] text-white dark:bg-[#F1F3F6] dark:text-[#14161A]'
                  : 'text-[#525866] dark:text-[#A6ADBB] hover:bg-white dark:hover:bg-[#171A21]'
              }`}
            >
              {getCategoryLabel(cat, true)}
            </button>
          ))}
        </div>

        {/* Grouped catalog */}
        <div className="space-y-9">
          {categoriesToRender.map((cat) => {
            const items = filtered.filter((i) => i.category === cat);
            if (items.length === 0) return null;
            return (
              <section key={cat} className="space-y-3">
                <h2 className="font-display text-[15px] font-semibold text-[#14161A] dark:text-[#F1F3F6]">
                  {getCategoryLabel(cat, false)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {items.map((item) => {
                    const Icon = ICON_MAP[item.iconName] || Type;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onLaunchTool(item)}
                        className="text-left p-4 bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] dark:hover:border-[#E04346] rounded-lg transition-colors flex items-start gap-3.5"
                      >
                        <div className="w-9 h-9 rounded-md bg-[#F3F4F6] dark:bg-[#1E222B] text-[#C8282B] dark:text-[#FF8A8C] flex items-center justify-center shrink-0">
                          <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-[13.5px] text-[#14161A] dark:text-[#F1F3F6] truncate">
                              {getItemLabel(item)}
                            </span>
                            {item.shortcut && (
                              <kbd className="font-mono text-[10.5px] text-[#6E7485] shrink-0">
                                {item.shortcut}
                              </kbd>
                            )}
                          </div>
                          <p className="text-[12px] text-[#6E7485] dark:text-[#7E8696] mt-1 leading-snug">
                            {getItemDescription(item)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
          {filtered.length === 0 && (
            <p className="py-12 text-center text-[14px] text-[#6E7485]">
              {te('allToolsEmpty', { query })}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
