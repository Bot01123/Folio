import {
  FileCheck2,
  Keyboard,
  Moon,
  RotateCcw,
  Sparkles,
  SpellCheck,
  Sun,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { DefaultHandlerStatus, PageViewMode, UserProfile } from '../../types/pdf';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  theme: 'light' | 'dark';
  onSetTheme: (theme: 'light' | 'dark') => void;
  viewMode: PageViewMode;
  onSetViewMode: (mode: PageViewMode) => void;
  measureUnit: 'mm' | 'cm' | 'in' | 'pt';
  onSetMeasureUnit: (unit: 'mm' | 'cm' | 'in' | 'pt') => void;
  aiEnabled: boolean;
  onToggleAi: (enabled: boolean) => void;
  spellCheckEnabled: boolean;
  onToggleSpellCheck: (enabled: boolean) => void;
  defaultHandlerStatus: DefaultHandlerStatus;
  onOpenDefaultHandler: () => void;
  userProfile: UserProfile;
  onOpenProfile: () => void;
  onOpenShortcuts: () => void;
  recentsCount: number;
  signaturesCount: number;
  onClearRecents: () => void;
}

function ToggleRow({
  icon: Icon,
  label,
  description,
  checked,
  onChange,
  accentClass,
}: {
  icon: typeof Sparkles;
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  accentClass: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex items-start gap-2.5 min-w-0">
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${accentClass}`} aria-hidden="true" />
        <div className="min-w-0">
          <div className="text-[13px] font-medium text-[#14161A] dark:text-white leading-snug">
            {label}
          </div>
          <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] leading-snug">
            {description}
          </div>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B] ${
          checked ? 'bg-[#C8282B] dark:bg-[#E04346]' : 'bg-[#CBD5E1] dark:bg-[#2F3542]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsModal({
  open,
  onClose,
  theme,
  onSetTheme,
  viewMode,
  onSetViewMode,
  measureUnit,
  onSetMeasureUnit,
  aiEnabled,
  onToggleAi,
  spellCheckEnabled,
  onToggleSpellCheck,
  defaultHandlerStatus,
  onOpenDefaultHandler,
  userProfile,
  onOpenProfile,
  onOpenShortcuts,
  recentsCount,
  signaturesCount,
  onClearRecents,
}: SettingsModalProps) {
  if (!open) return null;

  const profileSummary = [userProfile.fullName, userProfile.company].filter(Boolean).join(' · ');
  const handlerSummary =
    defaultHandlerStatus === 'granted'
      ? 'Varsayılan PDF açıcı izni verildi'
      : defaultHandlerStatus === 'dismissed'
        ? 'Şimdilik ertelendi'
        : 'Henüz ayarlanmadı';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ayarlar"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] max-h-[90vh] flex flex-col bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            Ayarlar
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ayarları kapat"
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-[13px] overflow-y-auto">
          {/* AI & Spellcheck toggles */}
          <div className="divide-y divide-[#E4E6EB] dark:divide-[#282D38] px-3 bg-[#F7F8FA] dark:bg-[#0F1115] rounded-lg border border-[#E4E6EB] dark:border-[#282D38]">
            <ToggleRow
              icon={Sparkles}
              label="Yapay Zeka Yazı Asistanı"
              description="Yazarken devam önerileri verir, metin yazar ve düzenler."
              checked={aiEnabled}
              onChange={onToggleAi}
              accentClass="text-[#C8282B] dark:text-[#FF8A8C]"
            />
            <ToggleRow
              icon={SpellCheck}
              label="Yazım Yanlışı Düzeltici"
              description="Word tarzı kırmızı dalgalı alt çizgi ve tek tıkla düzeltme."
              checked={spellCheckEnabled}
              onChange={onToggleSpellCheck}
              accentClass="text-[#2563EB] dark:text-[#60A5FA]"
            />
          </div>

          {/* Appearance */}
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#525866] dark:text-[#A6ADBB]">
              Görünüm Teması
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-lg border border-[#E4E6EB] dark:border-[#282D38]">
              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`h-8 inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors ${
                  theme === 'light'
                    ? 'bg-white text-[#14161A] shadow-xs'
                    : 'text-[#6E7485] hover:text-[#14161A] dark:hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                Açık
              </button>
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`h-8 inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors ${
                  theme === 'dark'
                    ? 'bg-[#1E222B] text-white shadow-xs'
                    : 'text-[#6E7485] hover:text-[#14161A] dark:hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                Koyu
              </button>
            </div>
          </div>

          {/* Default View Mode */}
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#525866] dark:text-[#A6ADBB]">
              Sayfa Görünümü
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-lg border border-[#E4E6EB] dark:border-[#282D38]">
              {(
                [
                  { id: 'continuous', label: 'Sürekli' },
                  { id: 'single', label: 'Tek Sayfa' },
                  { id: 'two-page', label: 'Çift Sayfa' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSetViewMode(m.id)}
                  className={`h-8 rounded-md text-[12.5px] font-medium transition-colors ${
                    viewMode === m.id
                      ? 'bg-white dark:bg-[#1E222B] text-[#14161A] dark:text-white shadow-xs'
                      : 'text-[#6E7485] dark:text-[#7E8696] hover:text-[#14161A] dark:hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Default Measurement Unit */}
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="settings-measure-unit"
              className="text-[12.5px] font-medium text-[#14161A] dark:text-[#F1F3F6]"
            >
              Ölçüm Birimi
            </label>
            <select
              id="settings-measure-unit"
              value={measureUnit}
              onChange={(e) => onSetMeasureUnit(e.target.value as 'mm' | 'cm' | 'in' | 'pt')}
              className="h-8 px-2.5 text-[12.5px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
            >
              <option value="mm">Milimetre (mm)</option>
              <option value="cm">Santimetre (cm)</option>
              <option value="in">İnç (in)</option>
              <option value="pt">Punto (pt)</option>
            </select>
          </div>

          {/* Quick links: Default Handler, Profile & Shortcuts */}
          <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDefaultHandler();
              }}
              className="w-full px-3 py-2.5 flex items-center justify-between gap-3 rounded-lg bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] transition-colors text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <FileCheck2 className="w-4 h-4 text-[#C8282B] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-medium text-[13px] text-[#14161A] dark:text-white">
                    Varsayılan PDF Açıcı
                  </div>
                  <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] truncate">
                    {handlerSummary}
                  </div>
                </div>
              </div>
              <span className="text-[12px] font-medium text-[#C8282B] dark:text-[#FF8A8C] shrink-0">
                Yönet
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenProfile();
              }}
              className="w-full px-3 py-2.5 flex items-center justify-between gap-3 rounded-lg bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] transition-colors text-left"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <User className="w-4 h-4 text-[#C8282B] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="font-medium text-[13px] text-[#14161A] dark:text-white">
                    Kullanıcı Bilgileri
                  </div>
                  <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] truncate">
                    {profileSummary || 'Henüz bilgi girilmedi'}
                  </div>
                </div>
              </div>
              <span className="text-[12px] font-medium text-[#C8282B] dark:text-[#FF8A8C] shrink-0">
                Düzenle
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShortcuts();
              }}
              className="w-full px-3 py-2.5 flex items-center justify-between gap-3 rounded-lg bg-[#F7F8FA] dark:bg-[#0F1115] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] transition-colors text-left"
            >
              <div className="flex items-center gap-2.5">
                <Keyboard className="w-4 h-4 text-[#525866] dark:text-[#A6ADBB] shrink-0" aria-hidden="true" />
                <span className="font-medium text-[13px] text-[#14161A] dark:text-white">
                  Klavye Kısayolları
                </span>
              </div>
              <kbd className="font-mono text-[11px] text-[#6E7485]">?</kbd>
            </button>
          </div>

          {/* Local Data */}
          <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] flex items-center justify-between gap-3">
            <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] tabular-nums">
              {recentsCount} son belge · {signaturesCount} kayıtlı imza
            </div>
            <button
              type="button"
              disabled={recentsCount === 0}
              onClick={onClearRecents}
              className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C8282B] dark:text-[#FF8A8C] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] rounded-md disabled:opacity-40 whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Geçmişi Temizle
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#6E7485] dark:text-[#7E8696]">
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>Ayarlarınız cihazınızda yerel olarak saklanır.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
