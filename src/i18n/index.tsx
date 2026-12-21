import React, { createContext, useContext, useMemo } from 'react';
import type { AppLanguage } from '../types/pdf';
import { TRANSLATIONS_CORE, type TranslationBundle } from './translations_core';
import { TRANSLATIONS_MORE } from './translations_more';

export type { TranslationBundle };
export type TranslationKey = keyof TranslationBundle;

export interface LanguageOption {
  code: AppLanguage;
  nativeName: string;
  englishName: string;
  bcp47: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', bcp47: 'tr-TR' },
  { code: 'en', nativeName: 'English', englishName: 'English', bcp47: 'en-US' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', bcp47: 'es-ES' },
  { code: 'zh', nativeName: '中文（简体）', englishName: 'Chinese (Mandarin)', bcp47: 'zh-CN' },
  { code: 'fr', nativeName: 'Français', englishName: 'French', bcp47: 'fr-FR' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', bcp47: 'de-DE' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese', bcp47: 'pt-BR' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', bcp47: 'ja-JP' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', bcp47: 'ru-RU' },
];

export const ALL_TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  ...TRANSLATIONS_CORE,
  ...TRANSLATIONS_MORE,
};

interface I18nContextValue {
  lang: AppLanguage;
  bcp47: string;
  setLang: (lang: AppLanguage) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: 'tr',
  bcp47: 'tr-TR',
  setLang: () => {},
  t: (key) => TRANSLATIONS_CORE.tr[key] ?? key,
});

export function I18nProvider({
  lang,
  setLang,
  children,
}: {
  lang: AppLanguage;
  setLang: (lang: AppLanguage) => void;
  children: React.ReactNode;
}) {
  const value = useMemo<I18nContextValue>(() => {
    const bundle = ALL_TRANSLATIONS[lang] ?? TRANSLATIONS_CORE.tr;
    const option = LANGUAGE_OPTIONS.find((o) => o.code === lang) ?? LANGUAGE_OPTIONS[0];
    return {
      lang,
      bcp47: option.bcp47,
      setLang,
      t: (key, vars) => {
        let template = bundle[key] ?? TRANSLATIONS_CORE.tr[key] ?? key;
        if (vars) {
          for (const [k, v] of Object.entries(vars)) {
            template = template.replaceAll(`{${k}}`, String(v));
          }
        }
        return template;
      },
    };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
