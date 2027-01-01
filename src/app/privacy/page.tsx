import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "سیاست حریم خصوصی | نقشیران",
  description: "نحوه دریافت و استفاده از اطلاعات حساب، تماس، نشانی سفارش و رسید پرداخت در فروشگاه تجهیزات نقشه‌برداری نقشیران.",
  alternates: { canonical: "/privacy" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "حریم خصوصی | نقشیران", description: "اطلاعات مربوط به حریم خصوصی و داده‌های سفارش در نقشیران.", url: "/privacy", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "فروشگاه تجهیزات نقشه‌برداری نقشیران" }] },
};

export default function PrivacyPage() {
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">حریم خصوصی</span></nav>
        <article className="panel space-y-5 p-5 sm:p-8">
          <h1 className="nq-h">سیاست حریم خصوصی نقشیران</h1>
          <p className="leading-8 text-[var(--muted)]">نقشیران برای ایجاد حساب، پاسخ‌گویی به درخواست‌ها و پردازش سفارش‌ها، بخشی از اطلاعاتی را که کاربر در سایت وارد می‌کند دریافت و نگهداری می‌کند. این صفحه نوع اطلاعات و کاربرد آن‌ها را به زبان ساده توضیح می‌دهد.</p>
          <section className="space-y-2"><h2 className="text-lg font-black">۱. چه اطلاعاتی دریافت می‌شود؟</h2><p className="leading-8 text-[var(--muted)]">اطلاعات حساب مانند نام و شماره موبایل؛ اطلاعات سفارش مانند کالاهای انتخاب‌شده، مبلغ، نشانی و کدپستی در صورت ارسال؛ و تصویر رسید پرداختی که خریدار برای بررسی سفارش بارگذاری می‌کند. اطلاعات فنی ضروری برای امنیت نشست و جلوگیری از سوءاستفاده نیز ممکن است در فرایند استفاده از سایت پردازش شود.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۲. اطلاعات برای چه استفاده می‌شود؟</h2><p className="leading-8 text-[var(--muted)]">اطلاعات برای ورود و مدیریت حساب، پاسخ به تماس‌ها، بررسی پرداخت، ثبت و پیگیری سفارش، هماهنگی تحویل و پشتیبانی پس از خرید استفاده می‌شود. تصویر رسید فقط برای بررسی پرداخت و پیگیری سفارش مربوط به آن دریافت می‌شود.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۳. دسترسی و نگهداری</h2><p className="leading-8 text-[var(--muted)]">دسترسی به اطلاعات سفارش و رسید پرداخت باید به افراد مجاز فروشگاه و در حد نیاز برای انجام وظایف مربوط محدود باشد. اطلاعات سفارش ممکن است تا زمانی که برای پیگیری، سوابق مالی یا تعهدات قانونی لازم است نگهداری شود. از ارسال اطلاعات ورود یا رمز عبور برای دیگران خودداری کنید.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۴. اصلاح اطلاعات</h2><p className="leading-8 text-[var(--muted)]">اگر شماره تماس، نام یا نشانی ثبت‌شده اشتباه است، پیش از پردازش یا ارسال سفارش برای اصلاح آن با فروشگاه تماس بگیرید. درخواست‌های مربوط به اطلاعات حساب و سفارش نیز از طریق راه‌های ارتباطی صفحه تماس پیگیری می‌شود.</p></section>
          <section className="space-y-2"><h2 className="text-lg font-black">۵. امنیت</h2><p className="leading-8 text-[var(--muted)]">برای حفاظت از حساب، از رمز عبور قوی استفاده کنید و پس از استفاده از دستگاه‌های مشترک خارج شوید. هیچ سامانه‌ای امنیت مطلق را تضمین نمی‌کند؛ در صورت مشاهده فعالیت مشکوک، موضوع را سریعاً به فروشگاه اطلاع دهید.</p></section>
          <p className="text-sm leading-7 text-[var(--muted)]">برای درخواست اصلاح اطلاعات یا پرسش درباره این سیاست، به صفحه <Link className="font-bold text-[var(--brand-ink)]" href="/contact">تماس با نقشیران</Link> مراجعه کنید.</p>
        </article>
      </div>
    </main>
  );
}
