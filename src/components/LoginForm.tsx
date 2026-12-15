"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { LockIcon, PhoneIcon, ShieldIcon, UserIcon } from "@/components/icons";
import { clearPendingProduct, pendingProductCode } from "@/lib/cart-storage";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";

type AuthMode = "login" | "register";

type LoginFormProps = {
  initialMode: AuthMode;
  nextPath: string;
  initialProductCode?: number | null;
};

export default function LoginForm({
  initialMode,
  nextPath,
  initialProductCode = null,
}: LoginFormProps) {
  const router = useRouter();
  const { user, loading: authLoading, refresh } = useAuth();
  const { addItem, showToast, ready: cartReady } = useCart();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const completing = useRef(false);
  const submitting = useRef(false);

  async function finishLogin() {
    if (completing.current) return;
    completing.current = true;
    const code = initialProductCode ?? pendingProductCode();
    if (code !== null) {
      try {
        const response = await fetch("/api/products", { cache: "no-store" });
        if (!response.ok) throw new Error("products unavailable");
        const data = await response.json();
        if (data.databaseConfigured === false)
          throw new Error("database unavailable");
        const product = data.products?.find(
          (p: { code: number }) => p.code === code,
        );
        clearPendingProduct();
        if (product && product.canPurchase !== false && product.stock > 0) {
          addItem({
            productId: product.id,
            code: product.code,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            stock: product.stock,
          });
          showToast("محصول انتخاب‌شده به سبد خرید اضافه شد");
        } else {
          showToast(
            "محصول انتخاب‌شده دیگر موجود نیست؛ محصول دیگری انتخاب کنید",
          );
        }
      } catch {
        completing.current = false;
        setError(
          "وارد شدید، اما دریافت محصول انجام نشد؛ دکمهٔ ادامه را بزنید تا دوباره تلاش کنیم.",
        );
        return;
      }
    }
    router.replace(nextPath);
    router.refresh();
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (user && cartReady && !authLoading) void finishLogin();
    }, 0);
    return () => window.clearTimeout(timer);
    // One completion per mount. The ref prevents double addition in Strict Mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, cartReady, authLoading]);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError("");
    setErrorCode("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    if (user) {
      await finishLogin();
      return;
    }
    if (!cartReady) {
      setError("در حال آماده‌سازی سبد خرید هستیم؛ لطفاً لحظه‌ای صبر کنید.");
      return;
    }
    setError("");
    setErrorCode("");
    submitting.current = true;
    setLoading(true);

    try {
      const registering = mode === "register";
      const response = await fetch(
        registering ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            registering
              ? { username, password, phone, fullName }
              : { username, password },
          ),
        },
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(
          data.error ??
            (registering ? "ثبت‌نام ناموفق بود" : "ورود ناموفق بود"),
        );
        setErrorCode(data.code ?? "");
        return;
      }

      const currentUser = await refresh();
      if (!currentUser) {
        setError(
          "ورود انجام شد اما نشست مرورگر تأیید نشد؛ اجازهٔ کوکی را بررسی و دوباره تلاش کنید.",
        );
        return;
      }
      await finishLogin();
    } catch {
      setError("خطا در برقراری ارتباط با سرور؛ دوباره تلاش کنید");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  const registering = mode === "register";
  const eye = (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {showPass ? <><path d="M3 3l18 18" /><path d="M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 9 4.5 10 6-.5.8-1.7 2.2-3.4 3.4M6.4 6.9C4.1 8.3 2.7 10.4 2 12c1 1.5 5 6 10 6 1.3 0 2.5-.3 3.6-.7" /></> : <><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}
    </svg>
  );

  return (
    <AuthShell>
      <div className="au-seg" data-mode={mode} role="group" aria-label="ورود یا ثبت‌نام">
        <i aria-hidden="true" />
        <button type="button" onClick={() => changeMode("login")} aria-pressed={!registering}>ورود</button>
        <button type="button" onClick={() => changeMode("register")} aria-pressed={registering}>ثبت‌نام</button>
      </div>

      <h1 className="au-title">{registering ? "ساخت حساب نقشیران" : "خوش برگشتید"}</h1>
      <p className="au-sub">
        {registering
          ? "برای خرید و پیگیری سفارش، شماره موبایل و اطلاعات حساب را وارد کنید."
          : "با نام کاربری و رمز عبورتان وارد شوید تا سبد خرید و سفارش‌هایتان در دسترس باشد."}
      </p>

      {user && (
        <button type="button" onClick={() => void finishLogin()} className="au-submit" style={{ marginTop: 18 }}>
          ادامهٔ خرید
        </button>
      )}
      <form hidden={Boolean(user)} onSubmit={onSubmit} className="au-form-grid">
        {registering && (
          <>
            <div className="au-field">
              <label htmlFor="register-phone">شماره موبایل <b>*</b></label>
              <div className="au-box">
                <span className="au-ic"><PhoneIcon className="h-5 w-5" /></span>
                <input id="register-phone" required type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="09131147897" dir="ltr" inputMode="tel" autoComplete="tel" />
              </div>
              <small>شماره برای هماهنگی و پیگیری سفارش در اختیار فروشگاه نقشیران قرار می‌گیرد.</small>
            </div>
            <div className="au-field">
              <label htmlFor="register-name">نام و نام خانوادگی <b>*</b></label>
              <div className="au-box">
                <span className="au-ic"><UserIcon className="h-5 w-5" /></span>
                <input id="register-name" required minLength={2} maxLength={128} value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="نام و نام خانوادگی گیرنده" autoComplete="name" />
              </div>
            </div>
          </>
        )}

        <div className="au-field">
          <label htmlFor="auth-username">نام کاربری انگلیسی</label>
          <div className="au-box">
            <span className="au-ic"><UserIcon className="h-5 w-5" /></span>
            <input id="auth-username" required minLength={registering ? 3 : 1} maxLength={32} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="username" dir="ltr" autoComplete="username" autoCapitalize="none" spellCheck={false} />
          </div>
          {registering && <small>فقط حروف انگلیسی، عدد و زیرخط؛ حداقل ۳ کاراکتر.</small>}
        </div>

        <div className="au-field">
          <label htmlFor="auth-password">رمز عبور</label>
          <div className="au-box">
            <span className="au-ic"><LockIcon className="h-5 w-5" /></span>
            <input id="auth-password" required type={showPass ? "text" : "password"} minLength={registering ? 8 : 1} maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={registering ? "حداقل ۸ کاراکتر" : "رمز عبور"} dir="ltr" autoComplete={registering ? "new-password" : "current-password"} />
            <button type="button" className="au-eye" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? "پنهان کردن رمز" : "نمایش رمز"}>{eye}</button>
          </div>
        </div>

        {error && (
          <div className="au-error" role="alert">
            {error}
            {errorCode === "PHONE_EXISTS" && (
              <button type="button" onClick={() => changeMode("login")}>ورود به حساب</button>
            )}
          </div>
        )}

        <button type="submit" disabled={loading || !cartReady} className="au-submit">
          {loading ? <span className="au-spin" aria-hidden="true" /> : null}
          {loading ? (registering ? "در حال ساخت حساب..." : "در حال ورود...") : registering ? "ثبت‌نام و ادامه خرید" : "ورود به حساب"}
          {!loading && <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>}
        </button>
      </form>

      <p className="au-note"><ShieldIcon className="h-4 w-4" />رمز عبور رمزنگاری‌شده ذخیره می‌شود؛ شماره موبایل برای تماس فروشگاه با شما ثبت می‌گردد.</p>

      <p className="au-switch">
        {registering ? "قبلاً حساب ساخته‌اید؟" : "برای نخستین خرید به حساب نیاز دارید؟"}{" "}
        <button type="button" onClick={() => changeMode(registering ? "login" : "register")}>{registering ? "وارد شوید" : "ثبت‌نام کنید"}</button>
      </p>
    </AuthShell>
  );
}
