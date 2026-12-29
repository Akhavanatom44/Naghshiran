import { normalizeSearch } from "@/lib/search";

export const ALL_CATEGORIES = "همه محصولات";

/** Unique, transparent vector artwork for every storefront category. */
export function categoryArt(name: string): string {
  const n = normalizeSearch(name);
  const has = (re: RegExp) => re.test(n);
  if (name === ALL_CATEGORIES) return "cat-all.svg";
  if (has(/توتال|دوربین/)) return "cat-totalstation.svg";
  if (has(/تئودولیت|تیودولیت/)) return "cat-theodolite.svg";
  if (has(/ترازیاب|نیوو|level/)) return "cat-level.svg";
  if (has(/سهپایه|پایه/)) return "cat-tripod.svg";
  if (has(/شاخص|جالون|شاقول|منشور/)) return "cat-staff.svg";
  if (has(/متر\s*چرخدار|چرخدار/)) return "cat-measuring-wheel.svg";
  if (has(/متر\s*لیزری|اندازه\s*گیری/)) return "cat-laser-meter.svg";
  if (has(/gnss|gps|جیپیاس|گیرنده|ماهواره|ژئودز/)) return "cat-gnss.svg";
  if (has(/بیسیم|رادیو|کنترلر|دستی/)) return "cat-radio.svg";
  if (has(/خطتراز|لیزری/)) return "cat-laser-level.svg";
  if (has(/هدف|تارگت/)) return "cat-target.svg";
  if (has(/پهپاد|drone/)) return "cat-equipment.svg";
  if (has(/کیف|باتری|شارژ|جعبه/)) return "cat-equipment.svg";
  return "cat-equipment.svg";
}
