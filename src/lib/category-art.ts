import { normalizeSearch } from "@/lib/search";

export const ALL_CATEGORIES = "همه محصولات";

export type CategoryArtPosition = {
  column: number;
  row: number;
  alt: string;
};

/**
 * Cropped positions inside the photographic category sheet supplied by the
 * store owner. The sheet contains eleven circular instrument photographs.
 * Coordinates are zero-based in a 4-column × 3-row sprite.
 */
export function categoryArt(name: string): CategoryArtPosition {
  const n = normalizeSearch(name).replace(/\\s+/g, "");
  const has = (re: RegExp) => re.test(n);
  if (name === ALL_CATEGORIES || has(/توتالاستیشن|دوربیننقشه/)) return { column: 0, row: 0, alt: "دوربین توتال استیشن نقشه‌برداری" };
  if (has(/تئودولیت|تیودولیت/)) return { column: 1, row: 0, alt: "تئودولیت نقشه‌برداری" };
  if (has(/ترازیاب/)) return { column: 2, row: 0, alt: "ترازیاب اپتیکی نقشه‌برداری" };
  if (has(/جیپیاس|gps|gnss/)) return { column: 3, row: 0, alt: "گیرنده جی‌پی‌اس و GNSS نقشه‌برداری" };
  if (has(/مترلیزری/)) return { column: 1, row: 1, alt: "متر لیزری" };
  if (has(/خطتراز|لیزری/)) return { column: 0, row: 1, alt: "خط‌تراز لیزری" };
  if (has(/بیسیم|رادیویی|واکی|رادیو/)) return { column: 2, row: 1, alt: "بی‌سیم و تجهیزات رادیویی نقشه‌برداری" };
  if (has(/سهپایه|پایه/)) return { column: 3, row: 1, alt: "سه‌پایه دوربین نقشه‌برداری" };
  if (has(/شاخص|جالون|شاقول/)) return { column: 0, row: 2, alt: "شاخص و جالون نقشه‌برداری" };
  if (has(/مترچرخدار|چرخدار/)) return { column: 1, row: 2, alt: "متر چرخدار اندازه‌گیری" };
  if (has(/هدف|تارگت|منشور|رفلکتور/)) return { column: 2, row: 2, alt: "هدف و تارگت نقشه‌برداری" };
  return { column: 0, row: 0, alt: "تجهیزات نقشه‌برداری" };
}
