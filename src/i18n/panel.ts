import { useMemo } from 'react';
import type { AppLanguage } from '../types/pdf';
import { useI18n } from './index';
import { PANEL_A, type PanelTranslationBundle } from './panel_a';
import { PANEL_B } from './panel_b';

export type PanelKey = keyof PanelTranslationBundle;

const ALL_PANEL: Record<AppLanguage, PanelTranslationBundle> = {
  ...PANEL_A,
  ...PANEL_B,
};

export function usePanelI18n() {
  const { lang } = useI18n();
  return useMemo(() => {
    const bundle = ALL_PANEL[lang] ?? PANEL_A.tr;
    const tp = (key: PanelKey, vars?: Record<string, string | number>): string => {
      let template = bundle[key] ?? PANEL_A.tr[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          template = template.replaceAll(`{${k}}`, String(v));
        }
      }
      return template;
    };
    return { tp, lang };
  }, [lang]);
}

export function getPanelText(
  lang: AppLanguage,
  key: PanelKey,
  vars?: Record<string, string | number>
): string {
  const bundle = ALL_PANEL[lang] ?? PANEL_A.tr;
  let template = bundle[key] ?? PANEL_A.tr[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      template = template.replaceAll(`{${k}}`, String(v));
    }
  }
  return template;
}
