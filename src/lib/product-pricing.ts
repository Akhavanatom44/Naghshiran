import offers from "@/data/special-offers.json";
import { catalogImageUrl } from "@/data/catalog";

const discounts = new Map(offers.map((offer) => [offer.code, offer.percent]));

/**
 * A missing database value (NULL) means "use the curated storefront offer".
 * An explicit zero is an administrator's instruction to remove that offer.
 * Keep this rule identical for product cards, cart refresh and checkout.
 */
function effectiveDiscount(code: number, discountPercent?: number | null): number {
  const selected = discountPercent == null ? discounts.get(code) ?? 0 : discountPercent;
  if (!Number.isFinite(selected)) return 0;
  return Math.min(99, Math.max(0, Math.trunc(selected)));
}

/** The same calculation is used by the catalog, cart refresh and order API. */
export function sellingPrice(
  code: number,
  basePrice: number,
  discountPercent?: number | null,
): number {
  const percent = effectiveDiscount(code, discountPercent);
  return Math.round((basePrice * (100 - percent)) / 100);
}

export function presentProduct<
  T extends {
    code: number;
    price: number;
    imageUrl: string;
    discountPercent?: number | null;
  },
>(product: T): Omit<T, "price" | "imageUrl" | "discountPercent"> & {
  imageUrl: string;
  price: number;
  discountPercent: number;
  originalPrice: number | undefined;
} {
  const discountPercent = effectiveDiscount(product.code, product.discountPercent);
  // Replace old seeded schematic URLs, but preserve custom merchant photos.
  const imageUrl =
    !product.imageUrl ||
    /^\/images\/catalog\/\d+\.(svg|jpg|png|webp)$/.test(product.imageUrl)
      ? catalogImageUrl(product.code)
      : product.imageUrl;
  return {
    ...product,
    imageUrl,
    originalPrice: discountPercent > 0 ? product.price : undefined,
    discountPercent,
    price: sellingPrice(product.code, product.price, discountPercent),
  };
}
