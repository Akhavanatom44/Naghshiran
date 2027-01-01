import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDE_ARTICLES } from "@/data/guides";
import { getSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return GUIDE_ARTICLES.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = GUIDE_ARTICLES.find((item) => item.slug === slug);
  if (!article) return { title: "راهنما پیدا نشد", robots: { index: false, follow: false } };
  return {
    title: `${article.title} | مجله نقشیران`,
    description: article.description,
    alternates: { canonical: `/guides/${article.slug}` },
    openGraph: {
      type: "article", locale: "fa_IR", siteName: "نقشیران",
      title: article.title, description: article.description, url: `/guides/${article.slug}`,
      images: [{ url: article.image, width: 1200, height: 630, alt: article.title }]
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.description, images: [article.image] }
  };
}

export default async function GuideDetail({ params }: Props) {
  const { slug } = await params;
  const article = GUIDE_ARTICLES.find((item) => item.slug === slug);
  if (!article) notFound();
  const site = await getSiteUrl();
  const articleUrl = `${site}/guides/${article.slug}`;
  const articleImage = article.image.startsWith("http") ? article.image : `${site}${article.image}`;
  const ld = [
    {
      "@context": "https://schema.org", "@type": "Article",
      headline: article.title, description: article.description,
      datePublished: article.publishedAt, dateModified: article.modifiedAt,
      image: [articleImage], inLanguage: "fa-IR",
      mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
      author: { "@type": "Organization", name: "نقشیران", url: site },
      publisher: { "@type": "Organization", name: "نقشیران", url: site, logo: { "@type": "ImageObject", url: `${site}/images/nq/logo.webp` } }
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "فروشگاه", item: site },
        { "@type": "ListItem", position: 2, name: "راهنماها", item: `${site}/guides` },
        { "@type": "ListItem", position: 3, name: article.title, item: articleUrl }
      ]
    }
  ];
  return (
    <main className="dk-page"><div className="nq-wrap nq-main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav className="crumbs" aria-label="مسیر"><Link href="/">فروشگاه</Link><span>›</span><Link href="/guides">راهنماها</Link><span>›</span><span className="cur">{article.title}</span></nav>
      <article className="panel space-y-5 p-5 sm:p-8">
        <header className="space-y-3">
          <h1 className="nq-h">{article.title}</h1>
          <p className="text-xs text-[var(--muted)]">به‌روزرسانی: {article.modifiedAt}</p>
          <p className="text-sm leading-8 text-[var(--muted)]">{article.intro}</p>
        </header>
        {article.sections.map(([heading, body]) => <section key={heading} className="space-y-2"><h2 className="text-lg font-black">{heading}</h2><p className="leading-8 text-[var(--muted)]">{body}</p></section>)}
        <section className="border-t border-[var(--line)] pt-5">
          <h2 className="font-black">مطالعه و بررسی بیشتر</h2>
          <div className="mt-3 flex flex-wrap gap-3">{article.links.map(([label, href]) => <Link className="pc-btn w-fit px-4" href={href} key={href}>{label}</Link>)}<Link className="pc-btn w-fit px-4" href="/services">خدمات تخصصی نقشیران</Link><Link className="pc-btn w-fit px-4" href="/guides">همه راهنماها</Link></div>
        </section>
      </article>
    </div></main>
  );
}
