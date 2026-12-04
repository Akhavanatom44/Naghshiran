export function faNum(value: number | string): string {
  return Number(value).toLocaleString("fa-IR");
}

export function formatToman(amount: number): string {
  return amount.toLocaleString("fa-IR") + " تومان";
}

export const STORE_NAME = "نقشیران";
export const STORE_OWNER = "منصور اخوان حریری";
export const STORE_ADDRESS =
  "اصفهان، خیابان استانداری، نبش خیابان فرشادی، فروشگاه مهندسی نقشیران";
export const STORE_PHONE_DISPLAY = "۰۹۱۳ ۱۱۴ ۷۸۹۷";
export const STORE_PHONE_TEL = "tel:+989131147897";

export const STORE_CARD_NUMBER = "6037997327623303";

/** Store inventory codes (1–199) are shown as NQ-001; other codes are shown as plain numbers. */
export function displayCode(code: number): string {
  return code > 0 && code < 200 ? `NQ-${String(code).padStart(3, "0")}` : faNum(code);
}
