import { useMemo } from 'react';
import type { AppLanguage, ToolCatalogItem } from '../types/pdf';
import { useI18n } from './index';
import { CATALOG_A, type CatalogLanguageBundle } from './catalog_a';
import { CATALOG_B } from './catalog_b';

const ALL_CATALOG: Record<AppLanguage, CatalogLanguageBundle> = {
  ...CATALOG_A,
  ...CATALOG_B,
};

export function useToolCatalogI18n() {
  const { lang } = useI18n();
  return useMemo(() => {
    const bundle = ALL_CATALOG[lang] ?? CATALOG_A.tr;
    const getCategoryLabel = (cat: ToolCatalogItem['category']): string =>
      bundle.categories[cat] ?? CATALOG_A.tr.categories[cat] ?? cat;
    const getItemLabel = (item: ToolCatalogItem): string =>
      bundle.items[item.id]?.label ?? item.label;
    const getItemDescription = (item: ToolCatalogItem): string =>
      bundle.items[item.id]?.description ?? item.description;
    return { getCategoryLabel, getItemLabel, getItemDescription, lang };
  }, [lang]);
}
