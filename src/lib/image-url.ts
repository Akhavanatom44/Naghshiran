/**
 * Product photos are uploaded as full-size originals (public/images/products/NQ-001_main.jpg).
 * The build step creates a small copy in t/ (lists) and a medium copy in m/ (product page).
 */
const PRODUCT_PHOTO = /^\/images\/products\/(NQ-\d{3}_(?:main|side|box))\.(?:jpe?g|png|webp)$/i;

export type PhotoVariant = "thumb" | "medium" | "full";

export function photoVariant(url: string, variant: PhotoVariant): string {
  if (variant === "full") return url;
  const m = PRODUCT_PHOTO.exec(url);
  return m ? `/images/products/${variant === "thumb" ? "t" : "m"}/${m[1]}.webp` : url;
}
