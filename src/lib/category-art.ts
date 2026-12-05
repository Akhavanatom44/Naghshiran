import { normalizeSearch } from "@/lib/search";

export const ALL_CATEGORIES = "همه محصولات";

/** Picks equipment artwork (public/images/nq) for a category by keyword. */
export function categoryArt(name: string): string {
  const n = normalizeSearch(name);
  const has = (re: RegExp) => re.test(n);
  if (name === ALL_CATEGORIES) return "i-globe";
  if (has(/توتال|تئودولیت|تیودولیت|دوربین/)) return "p-totalstation";
  if (has(/gnss|gps|جیپیاس|گیرنده|ماهواره|ژئودز/)) return "p-gnss";
  if (has(/پهپاد|drone/)) return "p-drone";
  if (has(/ترازیاب|خطتراز|نیوو|rotary/)) return "p-rotary";
  if (has(/سهپایه|پایه|جالون|شاخص/)) return "p-tripod";
  if (has(/بیسیم|رادیو|کنترلر|دستی|ابزار/)) return "p-handheld";
  if (has(/کیف|باتری|شارژ|جعبه/)) return "i-case";
  if (has(/هدف|تارگت|متر|اندازهگیری|لیزری/)) return "i-target";
  if (has(/نرمافزار|نقشه/)) return "i-globe";
  return "i-compass";
}
