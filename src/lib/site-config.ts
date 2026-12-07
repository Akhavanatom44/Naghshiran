/* eslint-disable @typescript-eslint/no-explicit-any */
/** Storefront settings the manager can change from the admin panel (stored as JSON in app_settings). */

export type SlideKind = "img" | "rich";
export type BuiltinSlide = { label: string; kind: SlideKind; d?: string; m?: string; variant?: "offers" | "gnss"; alt: string; href: string };

/** Slides that ship with the site. Ids are stable; the manager can reorder or switch them off. */
export const BUILTIN_SLIDES: Record<string, BuiltinSlide> = {
  "rich-offers": { label: "اسلاید سه‌بعدی «تخفیف‌های ویژه»", kind: "rich", variant: "offers", alt: "تخفیف‌های ویژه نقشیران", href: "#special-offers" },
  "rich-gnss": { label: "اسلاید سه‌بعدی «گیرنده GNSS»", kind: "rich", variant: "gnss", alt: "گیرنده‌های GNSS و GPS", href: "#shop" },
  d1: { label: "بنر: انتخاب حرفه‌ای‌ها (مرد با توتال استیشن)", kind: "img", d: "hero-d1", m: "hero-m1", alt: "نقشیران؛ فروشگاه تخصصی نقشه‌برداری، انتخاب حرفه‌ای‌ها", href: "#shop" },
  d2: { label: "بنر: بهترین کیفیت و قیمت", kind: "img", d: "hero-d2", m: "hero-m2", alt: "نقشیران؛ تجهیزات نقشه‌برداری با بهترین کیفیت و قیمت", href: "#categories" },
  d3: { label: "بنر: دوربین‌های نقشه‌برداری", kind: "img", d: "hero-d3", m: "b-total", alt: "دوربین‌های نقشه‌برداری با بهترین کیفیت و قیمت", href: "#shop" },
  d4: { label: "بنر: بالاترین کیفیت", kind: "img", d: "hero-d4", m: "b-gnss", alt: "تجهیزات نقشه‌برداری با بالاترین کیفیت", href: "#special-offers" },
};

export type SlideCfg = {
  id: string;
  enabled: boolean;
  href: string;
  /** Only for banners the manager adds: images uploaded to the repo under /images/. */
  custom?: { desktop: string; mobile: string; alt: string };
};

export type SiteConfig = {
  announcement: { enabled: boolean; text: string };
  slides: SlideCfg[];
  spotlight: { mode: "auto" | "off" | "pick"; code: number };
  rail: { enabled: boolean; speed: "slow" | "normal" | "fast"; title: string };
  shelves: { enabled: boolean; count: number };
  promos: { wide: boolean; pair: boolean };
};

export const DEFAULT_SLIDE_ORDER = ["rich-offers", "d1", "rich-gnss", "d2", "d3", "d4"];

export const DEFAULT_CONFIG: SiteConfig = {
  announcement: { enabled: true, text: "ارسال به سراسر کشور · تحویل حضوری در اصفهان · ضمانت اصالت کالا" },
  slides: DEFAULT_SLIDE_ORDER.map((id) => ({ id, enabled: true, href: BUILTIN_SLIDES[id].href })),
  spotlight: { mode: "auto", code: 0 },
  rail: { enabled: true, speed: "slow", title: "قطار تخفیف‌های ویژه" },
  shelves: { enabled: true, count: 4 },
  promos: { wide: true, pair: true },
};

export const RAIL_SECONDS_PER_CARD = { slow: 9, normal: 6, fast: 3.5 } as const;

const SAFE_HREF = /^(#[\w\-ء-ی]*|\/[^\s"'<>]*|tel:\+?[\d]+|https:\/\/[^\s"'<>]+)$/;
const SAFE_IMG = /^\/images\/[\w\-./]+$/;
export const isSafeHref = (v: unknown): v is string => typeof v === "string" && v.length <= 300 && SAFE_HREF.test(v);
export const isSafeImage = (v: unknown): v is string => typeof v === "string" && v.length <= 200 && SAFE_IMG.test(v) && !v.includes("..");

/** Validate whatever was stored and fill every gap with defaults, so a bad value can never break the home page. */
export function mergeConfig(raw: unknown): SiteConfig {
  const d = DEFAULT_CONFIG;
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, any>;
  const text = (v: unknown, fallback: string, max: number) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : fallback);

  const slides: SlideCfg[] = [];
  const seen = new Set<string>();
  if (Array.isArray(r.slides)) {
    for (const s of r.slides.slice(0, 20)) {
      if (!s || typeof s !== "object" || typeof s.id !== "string" || seen.has(s.id)) continue;
      const builtin = BUILTIN_SLIDES[s.id];
      const href = isSafeHref(s.href) ? s.href : builtin?.href ?? "#shop";
      if (builtin) slides.push({ id: s.id, enabled: s.enabled !== false, href });
      else if (s.id.startsWith("custom-") && s.custom && isSafeImage(s.custom.desktop) && isSafeImage(s.custom.mobile))
        slides.push({ id: s.id, enabled: s.enabled !== false, href, custom: { desktop: s.custom.desktop, mobile: s.custom.mobile, alt: text(s.custom.alt, "بنر نقشیران", 120) } });
      else continue;
      seen.add(s.id);
    }
  }
  // Built-in slides that are missing from the saved list are appended (e.g. after an update).
  for (const id of DEFAULT_SLIDE_ORDER) if (!seen.has(id) && (!Array.isArray(r.slides) || r.slides.length === 0)) slides.push({ id, enabled: true, href: BUILTIN_SLIDES[id].href });
  const ann = r.announcement ?? {};
  const rail = r.rail ?? {};
  const spot = r.spotlight ?? {};
  const shelves = r.shelves ?? {};
  const promos = r.promos ?? {};
  return {
    announcement: { enabled: ann.enabled !== false, text: text(ann.text, d.announcement.text, 160) },
    slides: slides.length ? slides : d.slides,
    spotlight: { mode: ["auto", "off", "pick"].includes(spot.mode) ? spot.mode : "auto", code: Number.isInteger(spot.code) && spot.code > 0 ? spot.code : 0 },
    rail: { enabled: rail.enabled !== false, speed: ["slow", "normal", "fast"].includes(rail.speed) ? rail.speed : "slow", title: text(rail.title, d.rail.title, 60) },
    shelves: { enabled: shelves.enabled !== false, count: Number.isInteger(shelves.count) ? Math.min(6, Math.max(0, shelves.count)) : d.shelves.count },
    promos: { wide: promos.wide !== false, pair: promos.pair !== false },
  };
}
