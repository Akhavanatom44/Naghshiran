import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "درباره نقشیران | فروشگاه تجهیزات نقشه‌برداری اصفهان",
  description: "آشنایی با فروشگاه نقشیران؛ عرضه‌کننده تجهیزات نقشه‌برداری و ژئوماتیک، از توتال استیشن و ترازیاب تا GPS و ابزارهای اندازه‌گیری در اصفهان.",
  alternates: { canonical: "/about" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "درباره نقشیران", description: "آشنایی با فروشگاه تخصصی تجهیزات نقشه‌برداری نقشیران در اصفهان.", url: "/about", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "فروشگاه تجهیزات نقشه‌برداری نقشیران" }] },
  twitter: { card: "summary_large_image", title: "درباره نقشیران | فروشگاه تجهیزات نقشه‌برداری", description: "آشنایی با فروشگاه نقشیران و گروه تجهیزات نقشه‌برداری و ژئوماتیک.", images: ["/images/nq/og.jpg"] },
};

export default function AboutPage() {
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">درباره ما</span></nav>
        <article className="panel space-y-5 p-5 sm:p-8">
          <h1 className="nq-h">درباره فروشگاه نقشیران</h1>
          <p className="leading-8 text-[var(--muted)]">
            نقشیران فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک در اصفهان است. در این فروشگاه گروهی از ابزارهای مورد استفاده نقشه‌برداران، مهندسان عمران و کاربران پروژه‌های میدانی عرضه می‌شود؛ از توتال استیشن، تئودولیت و ترازیاب تا GPS و GNSS، مترهای لیزری، خط‌تراز لیزری و متعلقات نقشه‌برداری.
          </p>
          <h2 className="text-lg font-black">چه تجهیزاتی در نقشیران پیدا می‌کنید؟</h2>
          <p className="leading-8 text-[var(--muted)]">
            کاتالوگ فروشگاه شامل دستگاه‌های اندازه‌گیری اصلی و لوازم جانبی مانند سه‌پایه، شاخص، جالون، متر چرخدار و تارگت است. مشخصات هر کالا، وضعیت موجودی، قیمت اعلام‌شده و لوازم همراه در صفحه همان محصول نمایش داده می‌شود. برای دستگاه‌های نو و کارکرده، اطلاعاتی که از همان کالا در اختیار فروشگاه قرار گرفته درج می‌شود؛ جزئیات نامشخص باید پیش از خرید با فروشگاه بررسی شود.
          </p>
          <h2 className="text-lg font-black">مشاوره و خرید</h2>
          <p className="leading-8 text-[var(--muted)]">
            انتخاب تجهیزات نقشه‌برداری به نوع پروژه، دقت موردنیاز و سازگاری ابزارها بستگی دارد. اگر بین چند مدل مردد هستید، پیش از ثبت سفارش درباره کاربرد، وضعیت دستگاه، اقلام همراه و شرایط ضمانت همان کالا پرس‌وجو کنید. امکان تحویل حضوری در اصفهان و ارسال سفارش به شهرهای دیگر فراهم شده است.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/category/توتال%20استیشن" className="pc-btn line w-auto px-5">مشاهده تجهیزات نقشه‌برداری</Link>
            <Link href="/contact" className="pc-btn w-auto px-5">تماس با نقشیران</Link>
          </div>
        </article>
      </div>
    </main>
  );
}
