import Link from "next/link";
import { getSiteUrl } from "@/lib/site-url";
import { STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

export type ServicePageData = {
  slug: "repair" | "calibration" | "rental";
  title: string;
  description: string;
  intro: string;
  sections: { title: string; body: string }[];
  bullets: string[];
  priceNote: string;
};

export default async function ServicePage({ service }: { service: ServicePageData }) {
  const site = await getSiteUrl();
  const url = `${site}/services/${service.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    serviceType: service.title,
    description: service.description,
    url,
    areaServed: { "@type": "City", name: "اصفهان" },
    provider: {
      "@type": "LocalBusiness",
      name: "فروشگاه نقشیران",
      telephone: "+989131147897",
      address: { "@type": "PostalAddress", addressLocality: "اصفهان", addressCountry: "IR" },
      url: site
    }
  };
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label="مسیر" className="crumbs">
          <Link href="/">فروشگاه</Link><span>›</span><Link href="/services">خدمات تخصصی</Link><span>›</span><span className="cur">{service.title}</span>
        </nav>
        <article className="panel space-y-5 p-5 sm:p-8">
          <header className="space-y-3">
            <p className="text-sm font-bold text-[var(--brand-ink)]">خدمات تخصصی تجهیزات نقشه‌برداری در اصفهان</p>
            <h1 className="nq-h">{service.title} در نقشیران</h1>
            <p className="leading-8 text-[var(--muted)]">{service.intro}</p>
          </header>
          <div className="rounded-2xl border border-[var(--line)] p-4">
            <h2 className="font-black">هزینه و برآورد خدمت</h2>
            <p className="mt-2 leading-8 text-[var(--muted)]">{service.priceNote}</p>
          </div>
          {service.sections.map((section) => (
            <section key={section.title} className="space-y-2">
              <h2 className="text-lg font-black">{section.title}</h2>
              <p className="leading-8 text-[var(--muted)]">{section.body}</p>
            </section>
          ))}
          <section className="space-y-3">
            <h2 className="text-lg font-black">پیش از تحویل دستگاه چه اطلاعاتی آماده کنیم؟</h2>
            <ul className="list-disc space-y-2 pr-6 leading-8 text-[var(--muted)]">{service.bullets.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>
          <div className="flex flex-wrap gap-3 border-t border-[var(--line)] pt-5">
            <a className="pc-btn w-auto px-5" href={STORE_PHONE_TEL}>تماس و استعلام: <span dir="ltr">{STORE_PHONE_DISPLAY}</span></a>
            <Link className="pc-btn line w-auto px-5" href="/contact">نشانی و راه‌های ارتباطی</Link>
            <Link className="pc-btn line w-auto px-5" href="/guides">مطالعه راهنماهای فنی</Link>
          </div>
        </article>
      </div>
    </main>
  );
}
