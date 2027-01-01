import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "قوانین و شرایط خرید | نقشیران",
  description: "قوانین ثبت سفارش، بررسی موجودی و قیمت، پرداخت، ارسال و شرایط ضمانت تجهیزات نقشه‌برداری در فروشگاه نقشیران.",
  alternates: { canonical: "/terms" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "قوانین و شرایط خرید | نقشیران", description: "شرایط خرید و ثبت سفارش از فروشگاه نقشیران.", url: "/terms", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "فروشگاه تجهیزات نقشه‌برداری نقشیران" }] },
};

export default function TermsPage() {
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">قوانین و شرایط</span></nav>
        <article className="panel space-y-5 p-5 sm:p-8">
          <h1 className="nq-h">قوانین و شرایط خرید از نقشیران</h1>
          <p className="leading-8 text-[var(--muted)]">این صفحه چارچوب عمومی ثبت و پیگیری سفارش در فروشگاه نقشیران را توضیح می‌دهد. شرایط اختصاصی هر کالا، از جمله وضعیت دستگاه و توافق‌های ضمانت یا تست، باید پیش از پرداخت با فروشگاه روشن شود.</p>
          <section className="space-y-2"><h2 className="text-lg font-black">۱. مشخصات، قیمت و موجودی کالا</h2><p className="leading-8 text-[var(--muted)]">مشخصات و وضعیت هر محصول بر اساس اطلاعات ثبت‌شده در صفحه همان کالا نمایش داده می‌شود. موجودی و قیمت ممکن است با تغییر فروش یا به‌روزرسانی فروشگاه تغییر کند. برای کالاهای استعلامی یا مشخصاتی که درج نشده‌اند، پیش از پرداخت از فروشگاه تأیید بگیرید.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۲. ثبت و تأیید سفارش</h2><p className="leading-8 text-[var(--muted)]">ثبت اطلاعات سفارش و بارگذاری فیش واریزی به‌تنهایی به معنای تأیید پرداخت یا قطعی شدن سفارش نیست. سفارش پس از بررسی اطلاعات و تأیید فروشگاه نهایی می‌شود. در صورت مغایرت مبلغ، موجودی یا اطلاعات سفارش، فروشگاه برای هماهنگی با خریدار تماس می‌گیرد.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۳. ارسال و تحویل</h2><p className="leading-8 text-[var(--muted)]">ارسال به سراسر کشور پس از هماهنگی انجام می‌شود و تحویل حضوری در اصفهان نیز امکان‌پذیر است. روش حمل، هزینه و زمان تقریبی تحویل با توجه به شهر مقصد و نوع کالا پیش از تأیید نهایی سفارش به خریدار اعلام می‌شود. تا پیش از دریافت این اطلاعات، هزینه یا زمان ثابتی را فرض نکنید.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۴. وضعیت دستگاه، ضمانت و مهلت تست</h2><p className="leading-8 text-[var(--muted)]">نو یا کارکرده بودن دستگاه، سال ساخت، شماره سریال، لوازم همراه، ضمانت و مهلت تست باید برای همان کالا در صفحه محصول یا توافق ثبت‌شده پیش از خرید مشخص باشد. شرایط یک محصول را به سایر محصولات تعمیم ندهید. حقوق قانونی خریدار مطابق مقررات لازم‌الاجرا محفوظ است.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۵. اطلاعات خریدار</h2><p className="leading-8 text-[var(--muted)]">خریدار مسئول وارد کردن نام، شماره تماس و در سفارش‌های ارسالی نشانی و کدپستی صحیح است. اگر اطلاعات تماس یا نشانی تغییر کرد، پیش از ارسال موضوع را به فروشگاه اطلاع دهید.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۶. پیگیری و اختلاف</h2><p className="leading-8 text-[var(--muted)]">برای پیگیری سفارش، اصلاح اطلاعات یا بررسی مغایرت، از راه‌های ارتباطی صفحه تماس استفاده کنید. بهتر است توافق‌های مربوط به مشخصات دستگاه، هزینه ارسال، ضمانت و مهلت تست را به‌صورت مکتوب نگه دارید.</p></section>
          <p className="text-sm leading-7 text-[var(--muted)]">برای پرسش درباره شرایط یک محصول، <Link className="font-bold text-[var(--brand-ink)]" href="/contact">با فروشگاه تماس بگیرید</Link>. سیاست داده‌های شخصی در صفحه <Link className="font-bold text-[var(--brand-ink)]" href="/privacy">حریم خصوصی</Link> توضیح داده شده است.</p>
        </article>
      </div>
    </main>
  );
}
