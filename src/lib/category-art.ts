import { normalizeSearch } from "@/lib/search";

export const ALL_CATEGORIES = "همه محصولات";

/** Purpose-made category photography; keep each category visually distinct. */
export function categoryArt(name: string): string {
  const n = normalizeSearch(name);
  const has = (re: RegExp) => re.test(n);
  if (name === ALL_CATEGORIES) return "i-globe";
  if (has(/توتال|totalstation/)) return "category-totalstation";
  if (has(/تئودولیت|تیودولیت|theodolite/)) return "category-theodolite";
  if (has(/ترازیاب|نیوو|auto.?level/)) return "category-level";
  if (has(/سهپایه|سه پایه|tripod/)) return "category-tripod";
  if (has(/شاخص|جالون|staff|pole/)) return "category-staff-prism";
  if (has(/متر چرخدار|چرخدار|wheel/)) return "category-wheel-meter";
  if (has(/متر لیزری|laser distance|فاصلهیاب/)) return "category-laser-distance";
  if (has(/gnss|gps|جیپیاس|گیرنده|ماهواره|ژئودز/)) return "category-gnss";
  if (has(/بیسیم|رادیو|واکی|radio/)) return "category-radio";
  if (has(/خطتراز|خط تراز|روتاری|rotary|لیزر خطی/)) return "category-laser-level";
  if (has(/هدف|تارگت|منشور|prism|target/)) return "category-target";
  if (has(/پهپاد|drone/)) return "p-drone";
  if (has(/کیف|باتری|شارژ|جعبه/)) return "i-case";
  if (has(/نرمافزار|نقشه/)) return "i-globe";
  return "i-compass";
}
