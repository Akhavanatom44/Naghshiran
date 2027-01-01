import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "پرسش‌های متداول خرید تجهیزات نقشه‌برداری | نقشیران",
  description: "پاسخ پرسش‌های رایج درباره خرید، موجودی، پرداخت، ارسال به سراسر کشور، تحویل حضوری و شرایط ضمانت تجهیزات نقشه‌برداری از نقشیران.",
  alternates: { canonical: "/faq" },
  openGraph: { type: "website", locale: "fa_IR", siteName: "نقشیران", title: "پرسش‌های متداول | نقشیران", description: "پاسخ پرسش‌های خرید و ارسال تجهیزات نقشه‌برداری از فروشگاه نقشیران.", url: "/faq", images: [{ url: "/images/nq/og.jpg", width: 1200, height: 630, alt: "فروشگاه تجهیزات نقشه‌برداری نقشیران" }] },
  twitter: { card: "summary_large_image", title: "پرسش‌های متداول خرید از نقشیران", description: "پاسخ پرسش‌های رایج درباره سفارش، موجودی، پرداخت، ارسال و انتخاب تجهیزات نقشه‌برداری.", images: ["/images/nq/og.jpg"] }
};

const questions: [string, string][] = [
  ["چطور از موجودی و قیمت دقیق یک دستگاه مطمئن شوم؟", "موجودی و قیمت درج‌شده را در صفحه همان محصول بررسی کنید. برای کالاهای استعلامی یا مواردی که نیاز به توضیح بیشتری دارند، پیش از پرداخت با فروشگاه تماس بگیرید."],
  ["آیا نقشیران به شهرهای دیگر هم ارسال دارد؟", "بله؛ ارسال سفارش به سراسر کشور پس از هماهنگی با فروشگاه انجام می‌شود. تحویل حضوری نیز در نشانی فروشگاه در اصفهان امکان‌پذیر است."],
  ["هزینه و زمان ارسال چقدر است؟", "هزینه، روش ارسال و زمان تقریبی تحویل به شهر مقصد، نوع کالا و روش حمل بستگی دارد. فروشگاه این موارد را پیش از تأیید نهایی سفارش با خریدار هماهنگ می‌کند؛ مبلغ یا زمان ثابتی برای همه سفارش‌ها اعلام نشده است."],
  ["سفارش چه زمانی نهایی می‌شود؟", "در روش پرداخت فعلی، خریدار اطلاعات سفارش و تصویر فیش واریزی را ثبت می‌کند. سفارش پس از بررسی و تأیید فروشگاه نهایی می‌شود؛ ثبت فرم به‌تنهایی به معنای تأیید پرداخت یا ارسال کالا نیست."],
  ["از کجا بفهمم دستگاه نو است یا کارکرده؟", "وضعیت کالا فقط زمانی قطعی تلقی می‌شود که در نام یا توضیحات همان محصول درج شده باشد. اگر وضعیت، سال ساخت، شماره سریال یا اقلام همراه روشن نیست، پیش از پرداخت از فروشگاه استعلام بگیرید."],
  ["آیا همه محصولات ضمانت یا مهلت تست یکسان دارند؟", "خیر؛ شرایط ضمانت و مهلت تست ممکن است با توجه به نوع و وضعیت دستگاه متفاوت باشد. هر توافق مربوط به همان کالا را پیش از پرداخت به‌صورت روشن و قابل استناد ثبت کنید."],
  ["چطور برای انتخاب دستگاه مشاوره بگیرم؟", "برای بررسی مدل، کاربرد، موجودی و شرایط تحویل با فروشگاه از طریق صفحه تماس ارتباط بگیرید."],
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: questions.map(([name, text]) => ({
    "@type": "Question",
    name,
    acceptedAnswer: { "@type": "Answer", text },
  })),
};

export default function FAQPage() {
  return (
    <main className="dk-page">
      <div className="nq-wrap nq-main">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        <nav aria-label="مسیر" className="crumbs"><Link href="/">فروشگاه</Link><span>›</span><span className="cur">پرسش‌های متداول</span></nav>
        <article className="panel space-y-5 p-5 sm:p-8">
          <h1 className="nq-h">پرسش‌های متداول خرید از نقشیران</h1>
          <p className="leading-8 text-[var(--muted)]">پاسخ پرسش‌های رایج درباره سفارش تجهیزات نقشه‌برداری، موجودی، پرداخت و ارسال را در این صفحه بخوانید. برای شرایط دقیق یک کالا، اطلاعات صفحه همان محصول و هماهنگی مستقیم با فروشگاه ملاک است.</p>
          {questions.map(([question, answer]) => (
            <section key={question} className="space-y-2 border-b border-[var(--line)] pb-4 last:border-0">
              <h2 className="text-lg font-black">{question}</h2>
              <p className="leading-8 text-[var(--muted)]">{answer}</p>
            </section>
          ))}
          <Link href="/contact" className="pc-btn w-auto px-5">تماس با نقشیران</Link>
        </article>
      </div>
    </main>
  );
}
