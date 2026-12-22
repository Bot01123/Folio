import { X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  const { t } = useI18n();
  const { te } = useExtraI18n();

  if (!open) return null;

  const list: Array<[string, string]> = [
    ['⌘K / Ctrl+K', te('scCmd')],
    ['⌘O / Ctrl+O', te('scOpen')],
    ['⌘S / Ctrl+S', te('scSave')],
    ['⌘F / Ctrl+F', te('scFind')],
    ['⌘P / Ctrl+P', te('scPrint')],
    ['⌘Z / Ctrl+Z', te('scUndo')],
    ['⌘⇧Z / Ctrl+Y', te('scRedo')],
    ['⌘+ / ⌘− / ⌘0', te('scZoom')],
    ['V', te('scSelect')],
    ['H', te('scHand')],
    ['T', te('scText')],
    ['M', te('scHighlight')],
    ['N', te('scNote')],
    ['D', te('scDraw')],
    ['R', te('scRedact')],
    ['← / →', te('scArrows')],
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={te('scTitle')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            {te('scTitle')}
          </h2>
          <button type="button" onClick={onClose} aria-label={t('close')} className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38] max-h-[60vh] overflow-y-auto px-5 py-1">
          {list.map(([key, label]) => (
            <li key={key} className="py-2.5 flex items-center justify-between gap-4 text-[13px]">
              <span className="text-[#374151] dark:text-[#CBD5E1]">{label}</span>
              <kbd className="font-mono text-[11.5px] px-2 py-0.5 rounded bg-[#F3F4F6] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] text-[#14161A] dark:text-[#F1F3F6] whitespace-nowrap">
                {key}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
