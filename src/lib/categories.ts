import type { Ui } from '../i18n';

export const categoryKeys = ['rings', 'earrings', 'pendants', 'bracelets', 'other'] as const;
export type CategoryKey = (typeof categoryKeys)[number];

// Старые русские значения (для обратной совместимости с уже существующими файлами).
export const legacyCategoryValues = ['кольца', 'серьги', 'подвески', 'браслеты', 'другое'] as const;

const legacyToKey: Record<string, CategoryKey> = {
  'кольца': 'rings',
  'серьги': 'earrings',
  'подвески': 'pendants',
  'браслеты': 'bracelets',
  'другое': 'other',
};

export function normalizeCategoryKey(value: string | undefined): CategoryKey | undefined {
  if (!value) return undefined;
  if ((categoryKeys as readonly string[]).includes(value)) return value as CategoryKey;
  return legacyToKey[value];
}

export function categoryLabel(value: string | undefined, ui: Ui): string | undefined {
  const key = normalizeCategoryKey(value);
  return key ? ui.categories[key] : undefined;
}
