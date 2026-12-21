import { X } from 'lucide-react';

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUT_LIST = [
  ['⌘K / Ctrl+K', 'Hızlı araç arama (Komut Paleti)'],
  ['⌘O / Ctrl+O', 'Bilgisayardan PDF aç'],
  ['⌘S / Ctrl+S', 'PDF kaydet / dışa aktar'],
  ['⌘F / Ctrl+F', 'Belge içinde metin ara'],
  ['⌘P / Ctrl+P', 'Yazdır'],
  ['⌘Z / Ctrl+Z', 'Geri al'],
  ['⌘⇧Z / Ctrl+Y', 'İleri al'],
  ['⌘+ / ⌘− / ⌘0', 'Yakınlaştır / uzaklaştır / %100'],
  ['V', 'Seçim aracı'],
  ['H', 'El (kaydırma) aracı'],
  ['T', 'Metin kutusu ekle'],
  ['M', 'Vurgula'],
  ['N', 'Yapışkan not'],
  ['D', 'Serbest çizim'],
  ['R', 'Sansür işareti'],
  ['← / →', 'Önceki / sonraki sayfa'],
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Klavye Kısayolları"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[460px] bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38]">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            Klavye Kısayolları
          </h2>
          <button type="button" onClick={onClose} aria-label="Kapat" className="p-1 text-[#6E7485]">
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <ul className="divide-y divide-[#E4E6EB] dark:divide-[#282D38] max-h-[60vh] overflow-y-auto px-5 py-1">
          {SHORTCUT_LIST.map(([key, label]) => (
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
