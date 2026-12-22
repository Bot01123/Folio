import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { ToolCatalogItem } from '../../types/pdf';
import { TOOL_CATALOG } from '../../utils/toolCatalog';
import { normalizeForSearch } from '../../utils/pdfMath';
import { useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';
import { useToolCatalogI18n } from '../../i18n/catalog';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (item: ToolCatalogItem) => void;
}

export function CommandPalette({ open, onClose, onSelectTool }: CommandPaletteProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();
  const { getCategoryLabel, getItemLabel, getItemDescription } = useToolCatalogI18n();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const matches = useMemo(() => {
    const q = normalizeForSearch(query.trim());
    if (!q) return TOOL_CATALOG;
    return TOOL_CATALOG.filter((item) =>
      normalizeForSearch(
        `${item.label} ${item.description} ${getItemLabel(item)} ${getItemDescription(item)} ${getCategoryLabel(item.category)} ${item.category} ${item.keywords.join(' ')}`
      ).includes(q)
    );
  }, [query, getCategoryLabel, getItemLabel, getItemDescription]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('searchTools')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 h-12 border-b border-[#E4E6EB] dark:border-[#282D38]">
          <Search className="w-4 h-4 text-[#6E7485] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && matches[0]) {
                onSelectTool(matches[0]);
                onClose();
              }
            }}
            placeholder={te('cmdSearchPh')}
            aria-label={t('searchTools')}
            className="flex-1 bg-transparent outline-none text-[14px] text-[#14161A] dark:text-[#F1F3F6]"
          />
          <button type="button" onClick={onClose} aria-label={t('close')} className="text-[#6E7485] hover:text-[#14161A] dark:hover:text-white">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-[360px] overflow-y-auto divide-y divide-[#E4E6EB]/60 dark:divide-[#282D38]/60">
          {matches.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => {
                  onSelectTool(item);
                  onClose();
                }}
                className="w-full px-4 py-2.5 text-left hover:bg-[#F3F4F6] dark:hover:bg-[#1E222B] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-[#14161A] dark:text-[#F1F3F6] truncate">
                    {getItemLabel(item)}
                  </div>
                  <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] truncate">
                    {getCategoryLabel(item.category)} · {getItemDescription(item)}
                  </div>
                </div>
                {item.shortcut && (
                  <kbd className="font-mono text-[10.5px] text-[#6E7485] shrink-0">
                    {item.shortcut}
                  </kbd>
                )}
              </button>
            </li>
          ))}
          {matches.length === 0 && (
            <li className="px-4 py-8 text-center text-[13px] text-[#6E7485]">
              {te('cmdNoMatch')}
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
