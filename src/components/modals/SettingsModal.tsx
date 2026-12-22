import {
  FileCheck2,
  Globe,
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
import type {
  AppLanguage,
  DefaultHandlerStatus,
  PageViewMode,
  UserProfile,
} from '../../types/pdf';
import { LANGUAGE_OPTIONS, useI18n } from '../../i18n';
import { useExtraI18n } from '../../i18n/extra';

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
  savedTabsCount?: number;
  onClearRecents: () => void;
  onClearSession?: () => void;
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
  savedTabsCount = 0,
  onClearRecents,
  onClearSession,
}: SettingsModalProps) {
  const { lang, setLang, t } = useI18n();
  const { te } = useExtraI18n();

  if (!open) return null;

  const profileSummary = userProfile.fullName.trim();
  const handlerSummary =
    defaultHandlerStatus === 'granted'
      ? t('handlerGranted')
      : defaultHandlerStatus === 'dismissed'
        ? t('handlerDismissed')
        : t('handlerUnset');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('settings')}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[480px] max-h-[90vh] flex flex-col bg-white dark:bg-[#171A21] border border-[#E4E6EB] dark:border-[#282D38] rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-5 h-13 flex items-center justify-between border-b border-[#E4E6EB] dark:border-[#282D38] shrink-0">
          <h2 className="font-display text-[16px] font-semibold text-[#14161A] dark:text-white">
            {t('settings')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="p-1 text-[#6E7485] hover:text-[#14161A] dark:hover:text-white rounded-md"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-[13px] overflow-y-auto">
          {/* App Language */}
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="settings-language"
              className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#14161A] dark:text-[#F1F3F6]"
            >
              <Globe className="w-4 h-4 text-[#C8282B] dark:text-[#FF8A8C]" aria-hidden="true" />
              <span>{t('settingsLanguage')}</span>
            </label>
            <select
              id="settings-language"
              value={lang}
              onChange={(e) => setLang(e.target.value as AppLanguage)}
              className="h-9 min-w-[180px] px-2.5 text-[12.5px] font-medium bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
            >
              {LANGUAGE_OPTIONS.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.nativeName}
                </option>
              ))}
            </select>
          </div>

          {/* AI & Spellcheck toggles */}
          <div className="divide-y divide-[#E4E6EB] dark:divide-[#282D38] px-3 bg-[#F7F8FA] dark:bg-[#0F1115] rounded-lg border border-[#E4E6EB] dark:border-[#282D38]">
            <ToggleRow
              icon={Sparkles}
              label={t('settingsAiLabel')}
              description={t('settingsAiDesc')}
              checked={aiEnabled}
              onChange={onToggleAi}
              accentClass="text-[#C8282B] dark:text-[#FF8A8C]"
            />
            <ToggleRow
              icon={SpellCheck}
              label={t('settingsSpellLabel')}
              description={t('settingsSpellDesc')}
              checked={spellCheckEnabled}
              onChange={onToggleSpellCheck}
              accentClass="text-[#2563EB] dark:text-[#60A5FA]"
            />
          </div>

          {/* Appearance */}
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#525866] dark:text-[#A6ADBB]">
              {t('settingsTheme')}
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
                {t('settingsThemeLight')}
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
                {t('settingsThemeDark')}
              </button>
            </div>
          </div>

          {/* Default View Mode */}
          <div className="space-y-2">
            <div className="text-[12px] font-semibold text-[#525866] dark:text-[#A6ADBB]">
              {t('settingsViewMode')}
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F3F4F6] dark:bg-[#0F1115] rounded-lg border border-[#E4E6EB] dark:border-[#282D38]">
              {(
                [
                  { id: 'continuous', label: t('viewContinuous') },
                  { id: 'single', label: t('viewSingle') },
                  { id: 'two-page', label: t('viewTwoPage') },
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
              {t('settingsMeasureUnit')}
            </label>
            <select
              id="settings-measure-unit"
              value={measureUnit}
              onChange={(e) => onSetMeasureUnit(e.target.value as 'mm' | 'cm' | 'in' | 'pt')}
              className="h-8 px-2.5 text-[12.5px] bg-[#F7F8FA] dark:bg-[#0F1115] text-[#14161A] dark:text-[#F1F3F6] border border-[#E4E6EB] dark:border-[#282D38] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C8282B]"
            >
              <option value="mm">{t('unitMm')}</option>
              <option value="cm">{t('unitCm')}</option>
              <option value="in">{t('unitIn')}</option>
              <option value="pt">{t('unitPt')}</option>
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
                    {t('settingsDefaultHandler')}
                  </div>
                  <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] truncate">
                    {handlerSummary}
                  </div>
                </div>
              </div>
              <span className="text-[12px] font-medium text-[#C8282B] dark:text-[#FF8A8C] shrink-0">
                {t('manage')}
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
                    {t('settingsProfileTitle')}
                  </div>
                  <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] truncate">
                    {profileSummary || t('settingsProfileEmpty')}
                  </div>
                </div>
              </div>
              <span className="text-[12px] font-medium text-[#C8282B] dark:text-[#FF8A8C] shrink-0">
                {t('edit')}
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
                  {t('settingsShortcuts')}
                </span>
              </div>
              <kbd className="font-mono text-[11px] text-[#6E7485]">?</kbd>
            </button>
          </div>

          {/* Local Data & Session */}
          <div className="pt-3 border-t border-[#E4E6EB] dark:border-[#282D38] space-y-3">
            {onClearSession && (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-medium text-[#14161A] dark:text-white">
                    {te('settingsSessionTitle')}
                  </div>
                  <div className="text-[11px] text-[#6E7485] dark:text-[#7E8696] leading-snug">
                    {te('settingsSessionDesc')}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={savedTabsCount === 0}
                  onClick={onClearSession}
                  className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#525866] dark:text-[#A6ADBB] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] hover:text-[#C8282B] dark:hover:text-[#FF8A8C] rounded-md disabled:opacity-40 whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  {te('clearSessionBtn')}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-3">
              <div className="text-[11.5px] text-[#6E7485] dark:text-[#7E8696] tabular-nums">
                {t('settingsRecentsSummary', { recents: recentsCount, sigs: signaturesCount })}
              </div>
              <button
                type="button"
                disabled={recentsCount === 0}
                onClick={onClearRecents}
                className="h-8 px-3 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#C8282B] dark:text-[#FF8A8C] border border-[#E4E6EB] dark:border-[#282D38] hover:border-[#C8282B] rounded-md disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                {t('clearHistory')}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#6E7485] dark:text-[#7E8696]">
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{t('settingsLocalNote')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
