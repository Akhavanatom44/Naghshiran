import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { products } from "@/db/schema";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { CATEGORY_GUIDES } from "@/data/category-guides";
import { presentProduct } from "@/lib/product-pricing";
import { categoryRank } from "@/lib/category-order";
import { faNum } from "@/lib/format";
import { normalizeSearch } from "@/lib/search";
import { getSiteUrl } from "@/lib/site-url";
import ProductCard, { type ProductForCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ name: string }> };

const key = (v: string | null | undefined) => normalizeSearch(v ?? "").replace(/\s+/g, "");
const decode = (raw: string) => { try { return decodeURIComponent(raw); } catch { return raw; } };

type Loaded = { category: string; items: ProductForCard[]; others: { name: string; count: number }[] };

async function load(raw: string): Promise<Loaded | null> {
  const wanted = key(decode(raw));
  let list: ProductForCard[];
  try {
    const db = await getDb();
    const rows = await db.select().from(products).where(eq(products.isActive, true));
    list = rows.map((r) => presentProduct({ id: r.id, code: r.code, name: r.name, description: r.description, price: r.price, imageUrl: r.imageUrl, stock: r.stock, category: r.category, discountPercent: r.discountPercent }));
  } catch {
    list = CATALOG_PRODUCTS.map((p) => presentProduct({ ...p, canPurchase: false }));
  }
  const items = list.filter((p) => key(p.category) === wanted);
  if (items.length === 0) return null;
  const category = items[0].category ?? decode(raw);
  const counts = new Map<string, number>();
  for (const p of list) if (p.category) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  const others = [...counts.entries()].filter(([n]) => key(n) !== wanted).map(([name, count]) => ({ name, count })).sort((a, b) => categoryRank(a.name) - categoryRank(b.name));
  items.sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0) || a.code - b.code);
  return { category, items, others };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).name);
  if (!data) return { title: "دسته‌بندی پیدا نشد", robots: { index: false, follow: false } };
  const { category, items } = data;
  const guide = CATEGORY_GUIDES[category];
  const prices = items.filter((p) => p.price > 0).map((p) => p.price);
  const from = prices.length ? ` شروع قیمت از ${faNum(Math.min(...prices))} تومان.` : "";
  const rawDescription = `${guide?.intro ?? `خرید ${category} از فروشگاه نقشیران.`} ${from} ارسال به سراسر کشور و تحویل حضوری در اصفهان.`;
  const description = rawDescription.length <= 155 ? rawDescription : `${rawDescription.slice(0, 152).replace(/\s+\S*$/, "").trim()}…`;
  const url = `/category/${encodeURIComponent(category)}`;
  return {
    title: `خرید ${category} | قیمت و راهنمای انتخاب | نقشیران`,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: `خرید ${category} | نقشیران`, description, url, images: items[0]?.imageUrl ? [{ url: items[0].imageUrl, alt: `تجهیزات دسته ${category}` }] : undefined },
    twitter: { card: "summary_large_image", title: `خرید ${category} | نقشیران`, description, images: items[0]?.imageUrl ? [items[0].imageUrl] : undefined },
  };
}

export default async function CategoryPage({ params }: Props) {
  const data = await load((await params).name);
  if (!data) notFound();
  const { category, items, others } = data;
  const guide = CATEGORY_GUIDES[category];
  const relatedGuide = category === "توتال استیشن" ? "/guides/used-total-station-buying-guide"
    : category === "ترازیاب" ? "/guides/check-auto-level"
    : category === "تئودولیت" ? "/guides/level-vs-theodolite"
    : category === "متر لیزری" ? "/guides/choose-laser-distance-meter"
    : category === "جی‌پی‌اس" ? "/guides/handheld-gps-vs-multifrequency-gnss"
    : "/guides";
  const available = items.filter((p) => p.stock > 0).length;
  const site = await getSiteUrl();
  const abs = (path: string) => `${site}${path}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: category,
      inLanguage: "fa-IR",
      description: guide?.intro,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: items.length,
        itemListElement: items.slice(0, 30).map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/products/${p.code}`), name: p.name })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "فروشگاه", item: abs("/") },
        { "@type": "ListItem", position: 2, name: category, item: abs(`/category/${encodeURIComponent(category)}`) },
      ],
    },
  ];

  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">{category}</span></nav>
        <header className="panel cat-head">
          <h1 className="nq-h">خرید {category}</h1>
          <p>{faNum(items.length)} مدل {category} در فروشگاه تخصصی نقشیران؛ {faNum(available)} کالا در حال حاضر موجود است. وضعیت و مشخصات هر کالا در صفحه اختصاصی آن درج شده است.</p>
        </header>
        <section aria-label={`راهنمای انتخاب ${category}`} className="panel space-y-4 p-5 sm:p-7">
          <h2 className="text-lg font-black">راهنمای انتخاب {category}</h2>
          {guide ? (
            <>
              <p className="leading-8 text-[var(--muted)]">{guide.intro}</p>
              <p className="leading-8 text-[var(--muted)]">{guide.detail}</p>
              <h3 className="font-black">نکات مهم پیش از خرید</h3>
              <ul className="list-disc space-y-2 pr-6 leading-7 text-[var(--muted)]">{guide.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
              <h3 className="font-black">پرسش‌های متداول</h3>
              <div className="space-y-3">
                {guide.faq.map(([question, answer]) => (
                  <div key={question} className="rounded-xl border border-[var(--line)] p-4">
                    <h4 className="font-bold">{question}</h4>
                    <p className="mt-2 leading-7 text-[var(--muted)]">{answer}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="leading-8 text-[var(--muted)]">برای انتخاب دقیق {category}، مشخصات ثبت‌شده در صفحه کالا، سازگاری با ابزارهای موجود و شرایط واقعی پروژه را بررسی کنید. در صورت ابهام درباره مدل، وضعیت یا اقلام همراه، پیش از خرید از فروشگاه راهنمایی بگیرید.</p>
          )}
        </section>
        <section className="panel flex flex-wrap items-center justify-between gap-3 p-4" aria-label={`مقاله مرتبط با ${category}`}>
          <p className="text-sm leading-7 text-[var(--muted)]">برای انتخاب آگاهانه‌تر، راهنمای تخصصی مرتبط با این دسته را هم مطالعه کنید.</p>
          <Link href={relatedGuide} className="pc-btn w-auto px-5">مطالعه راهنمای تخصصی</Link>
        </section>
        <section aria-label={`کالاهای ${category}`}>
          <div className="pgrid">{items.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}</div>
        </section>
        {others.length > 0 && (
          <nav className="panel" aria-label="سایر دسته‌بندی‌ها">
            <div className="st"><h2>سایر دسته‌بندی‌ها</h2></div>
            <div className="chips wrapchips">
              {others.map((o) => <Link key={o.name} href={`/category/${encodeURIComponent(o.name)}`} className="chip">{o.name} ({faNum(o.count)})</Link>)}
            </div>
          </nav>
        )}
      </div>
    </main>
  );
}
