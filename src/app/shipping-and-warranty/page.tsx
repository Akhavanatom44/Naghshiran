import type { Metadata } from "next";
import Link from "next/link";
import { STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

export const metadata: Metadata = {
  title: "ارسال، ضمانت و شرایط خرید | نقشیران",
  description: "روش ارسال سفارش‌ها، تحویل حضوری در اصفهان و نکات مهم ضمانت و بررسی تجهیزات نقشه‌برداری از فروشگاه نقشیران.",
  alternates: { canonical: "/shipping-and-warranty" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "ارسال و ضمانت کالا در نقشیران", description: "اطلاعات ارسال و ضمانت تجهیزات نقشه‌برداری نقشیران.", url: "/shipping-and-warranty", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "فروشگاه تجهیزات نقشه‌برداری نقشیران" }] },
};

export default function ShippingAndWarrantyPage() {
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">ارسال و ضمانت</span></nav>
        <article className="panel space-y-5 p-5 sm:p-8">
          <h1 className="nq-h">ارسال، ضمانت و شرایط خرید از نقشیران</h1>
          <section className="space-y-2">
            <h2 className="text-lg font-black">روش تحویل سفارش</h2>
            <p className="leading-8 text-[var(--muted)]">تحویل حضوری در اصفهان با هماهنگی فروشگاه امکان‌پذیر است. ارسال سفارش به شهرهای دیگر نیز پس از هماهنگی و دریافت پیش‌پرداخت طبق روش اعلام‌شده توسط فروشگاه انجام می‌شود. هزینه، زمان تقریبی و روش ارسال باید پیش از نهایی کردن سفارش مشخص شود.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black">وضعیت دستگاه و اقلام همراه</h2>
            <p className="leading-8 text-[var(--muted)]">برخی تجهیزات نو و برخی کارکرده هستند. وضعیت هر کالا، سال ساخت، شماره سریال و اقلام همراه فقط در صورت ثبت اطلاعات مربوط به همان محصول در صفحه آن نمایش داده می‌شود. پیش از پرداخت، درباره هر موردی که در صفحه محصول مشخص نشده است سؤال کنید و توافق نهایی را در رسید یا پیام قابل استناد نگه دارید.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black">ضمانت و مهلت تست</h2>
            <p className="leading-8 text-[var(--muted)]">شرایط ضمانت یکسانی برای همه تجهیزات وجود ندارد. هر ضمانت یا مهلت تستی که برای یک کالا معتبر باشد باید در توضیحات همان محصول یا توافق ثبت‌شده پیش از خرید ذکر شود. عبارت «ضمانت اصالت کالا» به‌تنهایی به معنای ضمانت تعمیر یا تعویض با مدت مشخص نیست؛ برای اطلاع از شرایط دقیق دستگاه موردنظر تماس بگیرید.</p>
          </section>
          <section className="space-y-2">
            <h2 className="text-lg font-black">مرجوعی و پیگیری</h2>
            <p className="leading-8 text-[var(--muted)]">شرایط بررسی درخواست مرجوعی یا ایراد کالا باید پیش از خرید و متناسب با نوع، وضعیت و مستندات همان سفارش به‌صورت روشن اعلام شود. برای جلوگیری از اختلاف، مشخصات، وضعیت ظاهری، لوازم همراه و توافق‌های مربوط به تست یا بازگشت کالا را پیش از پرداخت مکتوب کنید. حقوق قانونی خریدار مطابق مقررات لازم‌الاجرا محفوظ است.</p>
          </section>
          <p className="rounded-xl border border-[var(--line)] p-4 text-sm leading-7 text-[var(--muted)]">برای تأیید شرایط دقیق ارسال، ضمانت یا مهلت تست کالای موردنظر تماس بگیرید: <a href={STORE_PHONE_TEL} dir="ltr" className="font-black">{STORE_PHONE_DISPLAY}</a></p>
          <Link href="/contact" className="pc-btn w-auto px-5">اطلاعات تماس و نشانی فروشگاه</Link>
        </article>
      </div>
    </main>
  );
}
