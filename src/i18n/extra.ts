import { useMemo } from 'react';
import type { AppLanguage } from '../types/pdf';
import { useI18n } from './index';
import { EXTRA_A, type ExtraTranslationBundle } from './translations_extra_a';
import { EXTRA_B } from './translations_extra_b';

export type ExtraKey = keyof ExtraTranslationBundle;

const ALL_EXTRA: Record<AppLanguage, ExtraTranslationBundle> = {
  ...EXTRA_A,
  ...EXTRA_B,
};

export function useExtraI18n() {
  const { lang } = useI18n();
  return useMemo(() => {
    const bundle = ALL_EXTRA[lang] ?? EXTRA_A.tr;
    const te = (key: ExtraKey, vars?: Record<string, string | number>): string => {
      let template = bundle[key] ?? EXTRA_A.tr[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          template = template.replaceAll(`{${k}}`, String(v));
        }
      }
      return template;
    };
    return { te, lang };
  }, [lang]);
}
