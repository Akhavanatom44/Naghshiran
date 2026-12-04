/** Persian-friendly search normalisation shared by the header box and the catalog filter. */
export function normalizeSearch(value: string) {
  return value
    .toLocaleLowerCase("fa")
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[ةۀ]/g, "ه")
    // Half-spaces are optional in search: "نقشه‌برداری" and "نقشهبرداری" match.
    .replace(/\u200c/g, "");
}
