import rawCatalog from "./catalog.json";
import catalogImages from "./catalog-images.json";
import { displayCode } from "@/lib/format";

const IMAGE_BY_CODE: Record<string, string> = catalogImages;

/** Additional, actually supplied gallery photos for each product code. */
export const CATALOG_GALLERY_IMAGES: Record<number, string[]> = Object.fromEntries(
  rawCatalog.map((product) => [
    product.code,
    Object.values(product.images ?? {}).filter(
      (path) => typeof path === "string" && path !== product.images?.main,
    ),
  ]),
);

/** Optimized product photo when available, otherwise the local catalog illustration. */
export const CATALOG_PLACEHOLDER_IMAGE = "/images/catalog/placeholder.svg";

export function catalogImageUrl(code: number): string {
  return IMAGE_BY_CODE[String(code)] ?? CATALOG_PLACEHOLDER_IMAGE;
}

/** Prices come straight from the store inventory database (sell price, toman); no extra markup. */
export const CATALOG_MARKUP_PERCENT = 0;

export type CatalogEntry = (typeof rawCatalog)[number];
export type CatalogProduct = {
  id: number;
  code: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  category: string;
};

export function adjustedCatalogPrice(sourcePrice: number): number {
  return Math.round((sourcePrice * (100 + CATALOG_MARKUP_PERCENT)) / 100);
}

/**
 * Product codes are no longer stamped onto the product photo. They are part of
 * the description text instead, so the code stays searchable and visible in
 * the card, the cart, the order summary and the admin tables.
 *
 * The same wording is produced by scripts/seed-catalog.mjs for the database.
 */
export function withProductCode(description: string, code: number): string {
  const label = displayCode(code);
  const base = (description ?? "").trim();
  if (!base) return `کد محصول: ${label}`;
  if (base.includes("کد محصول")) return base;
  // Put the code first so it remains visible even when a compact card clamps a
  // long description to a few lines.
  return `کد محصول: ${label} — ${base}`;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = rawCatalog.map((product) => ({
  id: product.code,
  code: product.code,
  name: product.name,
  description: withProductCode(product.description, product.code),
  price: adjustedCatalogPrice(product.sourcePrice),
  imageUrl: catalogImageUrl(product.code),
  // Initial stock comes from the inventory database; afterwards it is managed
  // in the admin panel and orders, never overwritten by a catalog refresh.
  stock:
    typeof (product as { stock?: unknown }).stock === "number"
      ? (product as { stock: number }).stock
      : 99,
  category: product.category,
}));
