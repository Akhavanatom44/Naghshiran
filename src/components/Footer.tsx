"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import { MapPinIcon, PhoneIcon } from "@/components/icons";
import { STORE_ADDRESS, STORE_NAME, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const quick: [string, string][] = [
  ["/#shop", "همه محصولات"],
  ["/#special-offers", "تخفیف‌های ویژه"],
  ["/about", "درباره ما"],
  ["/contact", "تماس با ما"],
  ["/shipping-and-warranty", "ارسال و ضمانت"],
  ["/faq", "پرسش‌های متداول"],
  ["/terms", "قوانین و شرایط"],
  ["/privacy", "حریم خصوصی"],
  ["/compare", "مقایسه کالاها"],
  ["/cart", "سبد خرید"],
  ["/orders", "پیگیری سفارش"],
  ["/login", "ورود به حساب"],
];

export default function Footer({ categories = [] }: { categories?: { name: string }[] }) {
  const year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });
  return (
    <footer id="contact" className="ft">
      <button type="button" className="ft-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6" /></svg>
        بازگشت به بالای صفحه
      </button>
      <div className="wrap ft-grid">
        <section className="ft-about" aria-label="درباره نقشیران">
          <div className="ft-brand">
            <Logo size={48} />
            <div><p className="ft-brand-name">{STORE_NAME}</p><p className="ft-brand-sub">فروشگاه تخصصی تجهیزات نقشه‌برداری</p></div>
          </div>
          <p className="ft-description">تأمین تجهیزات نقشه‌برداری و ژئوماتیک، همراه با مشاوره تخصصی و ارسال به سراسر کشور.</p>
          <a href={STORE_PHONE_TEL} dir="ltr" className="ft-call">{STORE_PHONE_DISPLAY}</a>
        </section>
        <section>
          <h4>ارتباط با ما</h4>
          <ul className="ft-contact-list">
            <li className="ft-row"><span className="ft-ic"><MapPinIcon className="h-5 w-5" /></span><span>{STORE_ADDRESS}</span></li>
            <li className="ft-row"><span className="ft-ic"><PhoneIcon className="h-5 w-5" /></span><a href={STORE_PHONE_TEL} dir="ltr">{STORE_PHONE_DISPLAY}</a></li>
            <li className="ft-row"><Link href="/contact">نشانی و مسیریابی در نشان</Link></li>
          </ul>
        </section>
        <section>
          <h4>دسترسی سریع</h4>
          <ul className="ft-links">{quick.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </section>
        <section>
          <h4>دسته‌بندی‌های فعال</h4>
          <ul className="ft-links">{categories.map((c) => <li key={c.name}><Link href={`/category/${encodeURIComponent(c.name)}`}>{c.name}</Link></li>)}</ul>
        </section>
      </div>
      <div className="ft-copy"><div className="wrap"><p>© {year} فروشگاه {STORE_NAME} — کلیه حقوق محفوظ است.</p><p>تجهیزات تخصصی نقشه‌برداری در اصفهان</p></div></div>
    </footer>
  );
}
