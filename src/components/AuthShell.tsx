import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import { HeadsetIcon, MapPinIcon, PackageIcon, PhoneIcon, ShieldIcon } from "@/components/icons";
import { STORE_ADDRESS, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const features = [
  { icon: ShieldIcon, text: "رمز عبور رمزنگاری می‌شود و نشست حساب امن است" },
  { icon: PackageIcon, text: "شماره موبایل برای هماهنگی سفارش ذخیره می‌شود" },
  { icon: HeadsetIcon, text: "پشتیبانی تلفنی فروشگاه نقشیران" },
];

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:py-14">
      <div className="glass-card fade-in-up overflow-hidden rounded-[1.75rem] md:grid md:grid-cols-5">
        <aside className="nq-hero nq-dark relative hidden flex-col justify-between overflow-hidden rounded-none p-8 shadow-none md:col-span-2 md:flex">
          <div>
            <div className="flex items-center gap-3">
              <Logo size={58} />
              <div>
                <p className="text-2xl font-black text-white">نقشیران</p>
                <p className="text-xs text-[var(--brand)]">تجهیزات تخصصی نقشه‌برداری</p>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/nq/p-totalstation.webp" alt="" aria-hidden="true" className="mx-auto my-6 h-44 object-contain drop-shadow-[0_24px_22px_rgba(0,0,0,.55)] [animation:nq-float_6s_ease-in-out_infinite]" />
            <ul className="space-y-4">
              {features.map((f) => (
                <li key={f.text} className="flex items-start gap-3 text-sm leading-6 text-white/75">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--brand)]/30 bg-[var(--brand)]/12 text-[var(--brand)]"><f.icon className="h-4.5 w-4.5" /></span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8 space-y-2.5 border-t border-white/10 pt-5 text-xs text-white/70">
            <a href={STORE_PHONE_TEL} className="flex items-center gap-2 font-bold text-white transition hover:text-[var(--brand)]"><PhoneIcon className="h-4 w-4 text-[var(--brand)]" /><span dir="ltr">{STORE_PHONE_DISPLAY}</span></a>
            <p className="flex items-start gap-2 leading-5"><MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" />{STORE_ADDRESS}</p>
          </div>
        </aside>

        <section className="p-6 sm:p-10 md:col-span-3">
          <div className="mb-7 flex items-center gap-3 md:hidden">
            <Logo size={50} />
            <div>
              <p className="text-lg font-black text-white">نقشیران</p>
              <p className="text-[11px] text-[var(--muted)]">تجهیزات تخصصی نقشه‌برداری</p>
            </div>
          </div>
          {children}
        </section>
      </div>
    </main>
  );
}
