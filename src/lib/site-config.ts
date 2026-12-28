/* eslint-disable @typescript-eslint/no-explicit-any */
/** Storefront settings the manager can change from the admin panel (stored as JSON in app_settings). */

export type SlideKind = "img";
export type BuiltinSlide = { label: string; kind: SlideKind; d: string; m: string; alt: string; href: string };

/** Slides that ship with the site. Ids are stable; the manager can reorder or switch them off. */
export const BUILTIN_SLIDES: Record<string, BuiltinSlide> = {
  n1: { label: "بنر ۱: تجهیزات تخصصی نقشه‌برداری (توتال استیشن و کارگاه)", kind: "img", d: "/images/nq/hero-generated-1.webp", m: "/images/nq/hero-generated-1-m.webp", alt: "نقشیران؛ تجهیزات تخصصی نقشه‌برداری، دقت، کیفیت و اطمینان در هر پروژه", href: "#shop" },
  n2: { label: "بنر ۲: تجهیزات مهندسی نقشه‌برداری (غروب)", kind: "img", d: "/images/nq/hero-generated-2.webp", m: "/images/nq/hero-generated-2-m.webp", alt: "نقشیران؛ تجهیزات مهندسی نقشه‌برداری، ضمانت اصالت کالا، ارسال به سراسر کشور", href: "#categories" },
  n3: { label: "بنر ۳: کیفیت بالا، قیمت مناسب، پشتیبانی حرفه‌ای", kind: "img", d: "hero-n3", m: "hero-n3-m", alt: "نقشیران؛ کیفیت بالا، قیمت مناسب، پشتیبانی حرفه‌ای و تحویل حضوری در اصفهان", href: "#shop" },
  n4: { label: "بنر ۴: توتال استیشن و برج میلاد", kind: "img", d: "hero-n4", m: "hero-n4-m", alt: "نقشیران؛ تجهیزات مهندسی نقشه‌برداری، مشاوره تخصصی و ارسال سریع", href: "#special-offers" },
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
  /** SEO: Google Search Console "HTML tag" verification code and an optional custom home-page description. */
  seo: { googleVerification: string; description: string };
  /** Optional chat channels for the floating contact button (digits only for WhatsApp, user name for Telegram). */
  contact: { whatsapp: string; telegram: string };
};

export const DEFAULT_SLIDE_ORDER = ["n1", "n2", "n3", "n4"];

export const DEFAULT_CONFIG: SiteConfig = {
  announcement: { enabled: true, text: "ارسال به سراسر کشور · تحویل حضوری در اصفهان · ضمانت اصالت کالا" },
  slides: DEFAULT_SLIDE_ORDER.map((id) => ({ id, enabled: true, href: BUILTIN_SLIDES[id].href })),
  spotlight: { mode: "auto", code: 0 },
  rail: { enabled: true, speed: "slow", title: "قطار تخفیف‌های ویژه" },
  shelves: { enabled: true, count: 4 },
  promos: { wide: true, pair: true },
  seo: { googleVerification: "", description: "" },
  contact: { whatsapp: "", telegram: "" },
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
  const seo = r.seo ?? {};
  const contact = r.contact ?? {};
  return {
    announcement: { enabled: ann.enabled !== false, text: text(ann.text, d.announcement.text, 160) },
    slides: slides.length ? slides : d.slides,
    spotlight: { mode: ["auto", "off", "pick"].includes(spot.mode) ? spot.mode : "auto", code: Number.isInteger(spot.code) && spot.code > 0 ? spot.code : 0 },
    rail: { enabled: rail.enabled !== false, speed: ["slow", "normal", "fast"].includes(rail.speed) ? rail.speed : "slow", title: text(rail.title, d.rail.title, 60) },
    shelves: { enabled: shelves.enabled !== false, count: Number.isInteger(shelves.count) ? Math.min(6, Math.max(0, shelves.count)) : d.shelves.count },
    promos: { wide: promos.wide !== false, pair: promos.pair !== false },
    seo: {
      googleVerification: typeof seo.googleVerification === "string" && /^[\w-]{10,100}$/.test(seo.googleVerification.trim()) ? seo.googleVerification.trim() : "",
      description: typeof seo.description === "string" ? seo.description.trim().slice(0, 300) : "",
    },
    contact: {
      whatsapp: typeof contact.whatsapp === "string" && /^\d{8,15}$/.test(contact.whatsapp.replace(/[\s+()-]/g, "")) ? contact.whatsapp.replace(/[\s+()-]/g, "") : "",
      telegram: typeof contact.telegram === "string" && /^[A-Za-z]\w{3,31}$/.test(contact.telegram.replace(/^@/, "")) ? contact.telegram.replace(/^@/, "") : "",
    },
  };
}
