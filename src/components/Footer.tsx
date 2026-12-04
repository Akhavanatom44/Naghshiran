import Link from "next/link";
import Logo from "@/components/Logo";
import { CrosshairIcon, MapPinIcon, PhoneIcon, ShieldIcon, UserIcon } from "@/components/icons";
import { STORE_ADDRESS, STORE_NAME, STORE_OWNER, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const quick: [string, string][] = [["/#shop", "مشاهده محصولات"], ["/#categories", "دسته‌بندی تجهیزات"], ["/#special-offers", "تخفیف‌های ویژه"], ["/cart", "سبد خرید"], ["/orders", "پیگیری سفارش‌ها"], ["/login", "ورود به حساب کاربری"], ["/register", "ثبت‌نام"]];
const steps = ["ثبت‌نام و ورود به حساب کاربری", "افزودن محصولات به سبد خرید", "ارسال فیش واریزی", "تأیید سفارش و هماهنگی ارسال"];

export default function Footer() {
  const year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });
  return (
    <footer id="contact" className="ft">
      <div className="ft-stripe" aria-hidden="true" />
      <div className="nq-wrap ft-grid">
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Logo size={56} />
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
          <ol>
            {steps.map((t, n) => <li key={t} className="ft-row" style={{ alignItems: "center" }}><span className="ft-n">{(n + 1).toLocaleString("fa-IR")}</span>{t}</li>)}
          </ol>
          <p style={{ marginTop: 14, display: "flex", gap: 8, alignItems: "center", padding: 12, borderRadius: 14, border: "1px solid rgba(255,179,0,.25)", background: "rgba(255,179,0,.08)", color: "#ffd36a", fontSize: 12 }}><ShieldIcon className="h-5 w-5" />پرداخت شما پس از بررسی فیش، توسط ادمین فروشگاه تأیید می‌شود.</p>
        </div>
      </div>
      <div className="ft-copy">
        <div className="nq-wrap">
          <p>© {year} فروشگاه {STORE_NAME} — مدیریت: {STORE_OWNER}. کلیه حقوق محفوظ است.</p>
          <p style={{ display: "flex", alignItems: "center", gap: 6 }}><CrosshairIcon className="h-4 w-4" />دقیق، مانند یک نقشه‌بردار</p>
        </div>
      </div>
    </footer>
  );
}
