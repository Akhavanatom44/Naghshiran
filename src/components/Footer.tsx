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
  ["/guides", "راهنما و مقالات"],
  ["/terms", "قوانین و شرایط"],
  ["/privacy", "حریم خصوصی"],
];

export default function Footer() {
  const year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });
  return (
    <footer id="contact" className="ft">
      <div className="wrap ft-grid">
        <section className="ft-about" aria-label="درباره نقشیران">
          <div className="ft-brand">
            <Logo size={40} />
            <div>
              <p className="ft-brand-name">{STORE_NAME}</p>
              <p className="ft-brand-sub">تجهیزات تخصصی نقشه‌برداری</p>
            </div>
          </div>
          <p className="ft-description">تأمین تجهیزات نقشه‌برداری و ژئوماتیک، همراه با مشاوره تخصصی و ارسال به سراسر کشور.</p>
        </section>
        <section>
          <h4>ارتباط با ما</h4>
          <ul className="ft-contact-list">
            <li className="ft-row"><span className="ft-ic"><MapPinIcon className="h-4 w-4" /></span><span>{STORE_ADDRESS}</span></li>
            <li className="ft-row"><span className="ft-ic"><PhoneIcon className="h-4 w-4" /></span><a href={STORE_PHONE_TEL} dir="ltr">{STORE_PHONE_DISPLAY}</a></li>
          </ul>
          <a href={STORE_PHONE_TEL} dir="ltr" className="ft-call">تماس با نقشیران</a>
        </section>
        <section>
          <h4>دسترسی سریع</h4>
          <ul className="ft-links">{quick.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </section>
      </div>
      <div className="ft-copy">
        <div className="wrap">
          <p>© {year} فروشگاه {STORE_NAME} — کلیه حقوق محفوظ است.</p>
          <p>سازنده این سایت: <span className="ft-creator">علیرضا اخوان حریری</span></p>
        </div>
      </div>
    </footer>
  );
}
