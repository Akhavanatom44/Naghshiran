import type { Metadata } from "next";
import Link from "next/link";
import { STORE_ADDRESS, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

export const metadata: Metadata = {
  title: "تماس با نقشیران | آدرس و تلفن فروشگاه اصفهان",
  description: "اطلاعات تماس فروشگاه تجهیزات نقشه‌برداری نقشیران در اصفهان، نشانی خیابان استانداری و شماره تلفن پاسخ‌گویی.",
  alternates: { canonical: "/contact" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "تماس با نقشیران", description: "آدرس و شماره تماس فروشگاه نقشیران در اصفهان.", url: "/contact", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "فروشگاه تجهیزات نقشه‌برداری نقشیران" }] },
  twitter: { card: "summary_large_image", title: "تماس با نقشیران | آدرس و تلفن فروشگاه", description: "راه‌های ارتباط با فروشگاه تجهیزات نقشه‌برداری نقشیران در اصفهان.", images: ["/images/nq/og.jpg"] },
};

const NESHAN_URL = "https://neshan.org/maps/places/2f8ec7a8219f1a8d776216c6d7b05004";

export default function ContactPage() {
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">تماس با ما</span></nav>
        <section className="panel space-y-5 p-5 sm:p-8">
          <h1 className="nq-h">ارتباط با فروشگاه نقشیران</h1>
          <p className="leading-8 text-[var(--muted)]">برای استعلام قیمت و موجودی، دریافت راهنمایی درباره انتخاب تجهیزات نقشه‌برداری و هماهنگی تحویل حضوری با فروشگاه تماس بگیرید.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--line)] p-4">
              <h2 className="font-black">شماره تماس</h2>
              <a className="mt-3 inline-block text-lg font-black" href={STORE_PHONE_TEL} dir="ltr">{STORE_PHONE_DISPLAY}</a>
              <p className="mt-2 text-sm text-[var(--muted)]">برای اطمینان از موجودی و هماهنگی مراجعه، پیش از حرکت تماس بگیرید.</p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] p-4">
              <h2 className="font-black">نشانی فروشگاه</h2>
              <p className="mt-3 leading-8 text-[var(--muted)]">{STORE_ADDRESS}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">اصفهان، محله نقش جهان، محدوده خیابان فرشادی</p>
            </div>
          </div>
          <a href={NESHAN_URL} target="_blank" rel="noopener noreferrer" className="pc-btn w-auto px-5">مشاهده موقعیت و مسیریابی در نشان</a>

        </section>
      </div>
    </main>
  );
}
