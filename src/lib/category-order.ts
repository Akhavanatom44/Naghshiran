/** Stable Persian storefront category order: core instruments first, accessories second. */
const CATEGORY_ORDER = [
  "توتال استیشن",
  "تئودولیت",
  "ترازیاب",
  "جی‌پی‌اس",
  "خط‌تراز لیزری",
  "متر لیزری",
  "بی‌سیم و رادیویی",
  "سه‌پایه",
  "شاخص و جالون",
  "متر چرخدار",
] as const;

const MAIN_CATEGORIES: ReadonlySet<string> = new Set([
  "توتال استیشن",
  "تئودولیت",
  "ترازیاب",
  "جی‌پی‌اس",
  "خط‌تراز لیزری",
  "متر لیزری",
  "بی‌سیم و رادیویی",
]);

export function categoryRank(category: string): number {
  const index = CATEGORY_ORDER.indexOf(category as (typeof CATEGORY_ORDER)[number]);
  return index === -1 ? CATEGORY_ORDER.length : index;
}

export function sortCategories(categories: string[]): string[] {
  return [...categories].sort(
    (a, b) => categoryRank(a) - categoryRank(b) || a.localeCompare(b, "fa"),
  );
}

export function isMainCategory(category: string): boolean {
  return MAIN_CATEGORIES.has(category);
}
