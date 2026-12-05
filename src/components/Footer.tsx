"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import { CrosshairIcon, MapPinIcon, PhoneIcon, ShieldIcon, UserIcon } from "@/components/icons";
import { STORE_ADDRESS, STORE_NAME, STORE_OWNER, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const quick: [string, string][] = [["/#shop", "مشاهده محصولات"], ["/#categories", "دسته‌بندی تجهیزات"], ["/#special-offers", "تخفیف‌های ویژه"], ["/cart", "سبد خرید"], ["/orders", "پیگیری سفارش‌ها"], ["/login", "ورود به حساب"], ["/register", "ثبت‌نام"]];
const steps = ["ثبت‌نام و ورود به حساب کاربری", "افزودن محصولات به سبد خرید", "ارسال فیش واریزی", "تأیید سفارش و هماهنگی ارسال"];
const svc: [string, string, string][] = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.7 1.7 0 1 0 0-.01M17 19a1.7 1.7 0 1 0 0-.01", "ارسال به سراسر کشور", "پیک یا تحویل حضوری"],
  ["M12 3l8 3v6c0 4.5-3.2 7.9-8 9-4.8-1.1-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", "ضمانت اصالت کالا", "خرید مطمئن"],
  ["M3 6h18v12H3zM3 10h18M7 15h3", "پرداخت با فیش واریزی", "تأیید سریع سفارش"],
  ["M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3zM20 19c0 1.5-2 2-5 2", "پشتیبانی تلفنی", "مشاوره پیش از خرید"],
];

export default function Footer() {
  const year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });
  return (
    <footer id="contact" className="ft">
      <button type="button" className="ft-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 14 6-6 6 6" /></svg>
        بازگشت به بالای صفحه
      </button>
      <div className="wrap">
        <div className="ft-svc">
          {svc.map(([path, t, s]) => (
            <div key={t}>
              <span className="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg></span>
              <span><b>{t}</b><small>{s}</small></span>
            </div>
          ))}
        </div>
      </div>
      <div className="wrap ft-grid">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Logo size={58} />
            <div>
              <p style={{ fontSize: "1.2rem", fontWeight: 900, color: "#fff", lineHeight: 1.4 }}>{STORE_NAME}</p>
              <p style={{ color: "var(--brand)", fontSize: 12, lineHeight: 1.6 }}>تجهیزات تخصصی نقشه‌برداری</p>
            </div>
          </div>
          <p style={{ marginTop: 14 }}>فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک؛ خرید امن با فیش واریزی، تأیید سریع سفارش و ارسال به سراسر کشور یا تحویل حضوری در اصفهان.</p>
          <a href={STORE_PHONE_TEL} dir="ltr" className="ft-call">{STORE_PHONE_DISPLAY}</a>
        </div>
        <div>
          <h4>اطلاعات تماس</h4>
          <ul>
            <li className="ft-row"><span className="ft-ic"><MapPinIcon className="h-5 w-5" /></span><span>{STORE_ADDRESS}</span></li>
            <li className="ft-row"><span className="ft-ic"><PhoneIcon className="h-5 w-5" /></span><a href={STORE_PHONE_TEL} dir="ltr" style={{ color: "#fff", fontWeight: 800 }}>{STORE_PHONE_DISPLAY}</a></li>
            <li className="ft-row"><span className="ft-ic"><UserIcon className="h-5 w-5" /></span><span>مالک و مدیر فروشگاه: <b style={{ color: "#fff" }}>{STORE_OWNER}</b></span></li>
          </ul>
        </div>
        <div>
          <h4>دسترسی سریع</h4>
          <ul className="cols">{quick.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
        </div>
        <div>
          <h4>روند خرید از نقشیران</h4>
          <ol>{steps.map((t, n) => <li key={t} className="ft-row" style={{ alignItems: "center" }}><span className="ft-n">{(n + 1).toLocaleString("fa-IR")}</span>{t}</li>)}</ol>
          <p style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center", padding: 12, borderRadius: 14, border: "1px solid rgba(255,179,0,.25)", background: "rgba(255,179,0,.08)", color: "#ffd36a", fontSize: 12 }}><ShieldIcon className="h-5 w-5" />پرداخت شما پس از بررسی فیش، توسط ادمین فروشگاه تأیید می‌شود.</p>
        </div>
      </div>
      <div className="ft-stripe" aria-hidden="true" />
      <div className="ft-copy">
        <div className="wrap">
          <p>© {year} فروشگاه {STORE_NAME} — مدیریت: {STORE_OWNER}. کلیه حقوق محفوظ است.</p>
          <p style={{ display: "flex", alignItems: "center", gap: 6 }}><CrosshairIcon className="h-4 w-4" />دقیق، مانند یک نقشه‌بردار</p>
        </div>
      </div>
    </footer>
  );
}
