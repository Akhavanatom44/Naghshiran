import { normalizeSearch } from "@/lib/search";

export const ALL_CATEGORIES = "همه محصولات";

/**
 * Raster product photography for the category badges.
 * All images are existing self-hosted files under /public/images/nq.
 * The category tile clips them to a consistent circular frame in CSS.
 */
export function categoryArt(name: string): string {
  const n = normalizeSearch(name);
  const has = (re: RegExp) => re.test(n);
  if (name === ALL_CATEGORIES) return "p-totalstation.webp";
  if (has(/توتال|دوربین/)) return "p-totalstation.webp";
  if (has(/تئودولیت|تیودولیت/)) return "p-totalstation.webp";
  if (has(/ترازیاب|نیوو|level/)) return "p-rotary.webp";
  if (has(/سهپایه|پایه/)) return "p-tripod.webp";
  if (has(/شاخص|جالون|شاقول|منشور|هدف|تارگت/)) return "i-target.webp";
  if (has(/متر\s*چرخدار|چرخدار/)) return "p-handheld.webp";
  if (has(/متر\s*لیزری|اندازه\s*گیری/)) return "p-handheld.webp";
  if (has(/gnss|gps|جیپیاس|گیرنده|ماهواره|ژئودز/)) return "p-gnss.webp";
  if (has(/بیسیم|رادیو|کنترلر|دستی/)) return "p-handheld.webp";
  if (has(/خطتراز|لیزری/)) return "p-rotary.webp";
  if (has(/پهپاد|drone/)) return "p-drone.webp";
  if (has(/کیف|باتری|شارژ|جعبه/)) return "i-case.webp";
  return "p-totalstation.webp";
}
