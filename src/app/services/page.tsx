import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "تعمیر، کالیبراسیون و اجاره تجهیزات نقشه‌برداری | نقشیران",
  description: "خدمات تعمیر و عیب‌یابی، کالیبراسیون و اجاره تجهیزات نقشه‌برداری در اصفهان با هماهنگی کارشناسان نقشیران.",
  alternates: { canonical: "/services" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "خدمات تخصصی نقشیران", description: "تعمیر، کالیبراسیون و اجاره تجهیزات نقشه‌برداری در اصفهان.", url: "/services", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "خدمات تخصصی نقشیران" }] },
  twitter: { card: "summary_large_image", title: "خدمات تخصصی نقشیران", description: "تعمیر، کالیبراسیون و اجاره تجهیزات نقشه‌برداری.", images: ["/images/nq/og.jpg"] }
};

const services = [
  { href: "/services/repair", title: "تعمیر و عیب‌یابی تجهیزات", text: "بررسی ایرادهای عملکردی و ظاهری، ارزیابی اولیه و هماهنگی برای تعمیر دستگاه‌های نقشه‌برداری." },
  { href: "/services/calibration", title: "کالیبراسیون و کنترل دقت", text: "بررسی وضعیت اندازه‌گیری و هماهنگی کنترل یا تنظیم تخصصی دستگاه متناسب با مدل و نوع کاربرد." },
  { href: "/services/rental", title: "اجاره تجهیزات نقشه‌برداری", text: "هماهنگی اجاره دستگاه موردنیاز پروژه با توجه به مدل، مدت استفاده، متعلقات و زمان تحویل." }
];

export default function ServicesPage() {
  return (
    <main className="dk-page"><div className="nq-wrap nq-main">
      <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">خدمات تخصصی</span></nav>
      <header className="panel space-y-3 p-6"><h1 className="nq-h">خدمات تعمیر، کالیبراسیون و اجاره تجهیزات نقشه‌برداری</h1><p className="leading-8 text-[var(--muted)]">نقشیران علاوه بر عرضه تجهیزات نقشه‌برداری، برای تعمیر و عیب‌یابی، کالیبراسیون و کنترل دقت و اجاره دستگاه نیز خدمات ارائه می‌کند. جزئیات هر درخواست با توجه به مدل دستگاه، وضعیت فنی و نیاز پروژه بررسی و پیش از انجام کار با مشتری هماهنگ می‌شود.</p></header>
      <div className="mt-5 grid gap-4 md:grid-cols-3">{services.map((s) => <article key={s.href} className="panel flex flex-col gap-3 p-5"><h2 className="text-lg font-black">{s.title}</h2><p className="flex-1 text-sm leading-7 text-[var(--muted)]">{s.text}</p><Link href={s.href} className="pc-btn w-fit px-5">جزئیات خدمت</Link></article>)}</div>
    </div></main>
  );
}
