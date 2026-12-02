import Link from "next/link";
import Logo from "@/components/Logo";
import { CrosshairIcon, MapPinIcon, PhoneIcon, ShieldIcon, UserIcon } from "@/components/icons";
import { STORE_ADDRESS, STORE_NAME, STORE_OWNER, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const quick: [string, string][] = [["/#shop", "مشاهده محصولات"], ["/#categories", "دسته‌بندی تجهیزات"], ["/#special-offers", "تخفیف‌های ویژه"], ["/cart", "سبد خرید"], ["/orders", "پیگیری سفارش‌ها"], ["/login", "ورود به حساب کاربری"], ["/register", "ثبت‌نام"]];
const steps = ["ثبت‌نام و ورود به حساب کاربری", "افزودن محصولات به سبد خرید", "ارسال فیش واریزی", "تأیید سفارش توسط ادمین و هماهنگی ارسال"];

export default function Footer() {
  const year = new Date().toLocaleDateString("fa-IR", { year: "numeric" });
  return (
    <footer id="contact" className="nq-foot nq-dark relative mt-16 overflow-hidden bg-[var(--footer)] text-white">
      <div className="h-1.5 bg-[repeating-linear-gradient(135deg,#ffb300_0_16px,#0b1730_16px_32px)]" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/nq/p-tripod.webp" alt="" aria-hidden="true" loading="lazy" className="pointer-events-none absolute -bottom-6 left-4 hidden h-72 opacity-[.12] lg:block" />
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <Logo size={58} />
            <div>
              <p className="text-xl font-black">{STORE_NAME}</p>
              <p className="text-xs text-[var(--brand)]">تجهیزات تخصصی نقشه‌برداری</p>
            </div>
          </div>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">فروشگاه تخصصی تجهیزات نقشه‌برداری و ژئوماتیک؛ خرید امن با فیش واریزی، تأیید سریع سفارش و ارسال به سراسر کشور یا تحویل حضوری در اصفهان.</p>
          <a href={STORE_PHONE_TEL} dir="ltr" className="dk-btn dk-btn-red mt-5 !w-auto px-6 !py-3 text-center">{STORE_PHONE_DISPLAY}</a>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-black">اطلاعات تماس</h4>
          <ul className="space-y-4 text-sm leading-6 text-[var(--muted)]">
            <li className="flex gap-3"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/15 text-[var(--brand)]"><MapPinIcon className="h-4.5 w-4.5" /></span><span>{STORE_ADDRESS}</span></li>
            <li className="flex gap-3"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/15 text-[var(--brand)]"><PhoneIcon className="h-4.5 w-4.5" /></span><a href={STORE_PHONE_TEL} className="font-bold text-white" dir="ltr">{STORE_PHONE_DISPLAY}</a></li>
            <li className="flex gap-3"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--brand)]/15 text-[var(--brand)]"><UserIcon className="h-4.5 w-4.5" /></span><span>مالک و مدیر فروشگاه: <b className="text-white">{STORE_OWNER}</b></span></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-black">دسترسی سریع</h4>
          <ul className="space-y-2.5 text-sm text-[var(--muted)]">
            {quick.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-black">روند خرید از نقشیران</h4>
          <ol className="space-y-3 text-sm text-[var(--muted)]">
            {steps.map((t, n) => (
              <li key={t} className="flex items-center gap-2.5"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--brand)] text-xs font-black text-[#0b1730]">{(n + 1).toLocaleString("fa-IR")}</span>{t}</li>
            ))}
          </ol>
          <div className="mt-5 flex items-center gap-2 rounded-2xl border border-[var(--brand)]/25 bg-[var(--brand)]/8 p-3 text-xs text-[#ffd36a]"><ShieldIcon className="h-5 w-5 shrink-0" />پرداخت شما پس از بررسی فیش، توسط ادمین فروشگاه تأیید می‌شود.</div>
        </div>
      </div>
      <div className="relative border-t border-white/10 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center text-xs text-[var(--muted)] sm:px-6 md:flex-row">
          <p>© {year} فروشگاه {STORE_NAME} — مدیریت: {STORE_OWNER}. کلیه حقوق محفوظ است.</p>
          <p className="flex items-center gap-1.5"><CrosshairIcon className="h-4 w-4 text-[var(--brand)]" />دقیق، مانند یک نقشه‌بردار</p>
        </div>
      </div>
    </footer>
  );
}
