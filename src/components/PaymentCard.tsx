"use client";

import { useEffect, useRef, useState } from "react";

export default function PaymentCard() {
  const [notice, setNotice] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/payment-details", { cache: "no-store" })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || typeof data.cardNumber !== "string") throw new Error(data.error ?? "دریافت اطلاعات پرداخت ممکن نشد");
        return data.cardNumber as string;
      })
      .then((value) => { if (active) setCardNumber(value); })
      .catch((error) => { if (active) setNotice(error instanceof Error ? error.message : "دریافت اطلاعات پرداخت ممکن نشد"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="my-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/payment/melli-card.svg"
        alt="کارت بانک ملی ایران برای واریز به فروشگاه نقشیران"
        width={860}
        height={510}
        className="mx-auto w-full max-w-md rounded-2xl shadow-xl"
      />
      <label htmlFor="seller-card" className="mt-4 block text-xs font-bold text-amber-200">
        شماره کارت بانک ملی
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="seller-card"
          ref={input}
          readOnly
          value={cardNumber}
          placeholder={loading ? "در حال دریافت اطلاعات پرداخت..." : "شماره کارت در دسترس نیست"}
          dir="ltr"
          className="input-field min-w-0 flex-1 text-center font-mono text-lg tracking-wider"
          onFocus={(e) => e.target.select()}
        />
        <button
          type="button"
          disabled={!cardNumber}
          className="btn-outline rounded-xl px-4 py-2 text-xs disabled:opacity-50"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(cardNumber);
              setNotice("شماره کارت کپی شد.");
            } catch {
              input.current?.focus();
              input.current?.select();
              setNotice("کپی خودکار ممکن نیست؛ شماره انتخاب شده است، آن را کپی کنید.");
            }
          }}
        >
          کپی شماره کارت
        </button>
      </div>
      <p role="status" className="mt-1 text-xs text-emerald-200">{notice}</p>
    </div>
  );
}
