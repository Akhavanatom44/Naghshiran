import type { ReactNode } from "react";
import Logo from "@/components/Logo";
import { PhoneIcon, MapPinIcon } from "@/components/icons";
import { STORE_ADDRESS, STORE_PHONE_DISPLAY, STORE_PHONE_TEL } from "@/lib/format";

const points = ["ضمانت اصالت کالا", "ارسال به سراسر کشور", "مشاوره و پشتیبانی تلفنی"];

/** Login / register frame: a surveyor's "instrument view" on one side, the form on the other. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="au">
      <div className="au-card">
        <aside className="au-visual nq-dark">
          <div className="au-brand">
            <Logo size={52} />
            <div><b>نقشیران</b><small>تجهیزات تخصصی نقشه‌برداری</small></div>
          </div>
          <div className="au-camera-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="au-camera" src="/images/nq/login-totalstation.png" alt="دوربین واقعی نقشه‌برداری نقشیران" width={250} height={360} loading="eager" decoding="async" />
          </div>
          <p className="au-coords" dir="ltr" aria-hidden="true">N 32°39′ &nbsp;·&nbsp; E 51°40′</p>
          <ul className="au-points">
            {points.map((t) => <li key={t}><i aria-hidden="true">✓</i>{t}</li>)}
          </ul>
          <div className="au-contact">
            <a href={STORE_PHONE_TEL} dir="ltr"><PhoneIcon className="h-4 w-4" />{STORE_PHONE_DISPLAY}</a>
            <p><MapPinIcon className="h-4 w-4" />{STORE_ADDRESS}</p>
          </div>
        </aside>
        <section className="au-formside">{children}</section>
      </div>
    </main>
  );
}
