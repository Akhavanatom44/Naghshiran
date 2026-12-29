import assert from "node:assert/strict";
import { test } from "node:test";
import { productSchema, productUpdateSchema } from "../src/lib/seller-products";
import { STORE_ADDRESS } from "../src/lib/format";
import { readFileSync } from "node:fs";
const product = {
  code: 900,
  name: "محصول آزمایشی",
  description: "توضیحات",
  category: "ابزار",
  price: 1000,
  stock: 2,
  discountPercent: 20,
  isActive: true,
  imageUrl: "https://example.com/p.jpg",
};
test("seller input rejects bad codes, prices, discounts and unsafe images", () => {
  assert.equal(productSchema.safeParse(product).success, true);
  for (const patch of [
    { code: -1 },
    { code: 2.5 },
    { price: -10 },
    { stock: -1 },
    { discountPercent: 100 },
    { discountPercent: -1 },
    { imageUrl: "javascript:alert(1)" },
    { imageUrl: "data:image/svg+xml,<svg/>" },
    { imageUrl: "//evil.test/image" },
    { name: " " },
    { description: "" },
  ]) {
    assert.equal(
      productSchema.safeParse({ ...product, ...patch }).success,
      false,
      JSON.stringify(patch),
    );
  }
  assert.equal(
    productSchema.safeParse({
      ...product,
      imageUrl: "/api/product-images/abc-123",
    }).success,
    true,
  );
});
test("payment details are served only after authentication, not embedded in public client assets", () => {
  const format = readFileSync("src/lib/format.ts", "utf8");
  const component = readFileSync("src/components/PaymentCard.tsx", "utf8");
  const illustration = readFileSync("public/images/payment/melli-card.svg", "utf8");
  const endpoint = readFileSync("src/app/api/payment-details/route.ts", "utf8");
  assert.ok(!format.includes("STORE_CARD_NUMBER"));
  assert.ok(!component.includes("6037997327623303"));
  assert.ok(!illustration.includes("6037 9973 2762 3303"));
  assert.ok(endpoint.includes("getCurrentUser(true)"));
  assert.ok(endpoint.includes("Cache-Control"));
  assert.ok(endpoint.includes("process.env.STORE_CARD_NUMBER"));
  assert.ok(!endpoint.includes("6037997327623303"));
  assert.ok(STORE_ADDRESS.includes("فروشگاه مهندسی نقشیران"));
});
test("no public credential form or footer admin link remains", () => {
  assert.ok(
    !readFileSync("src/components/Footer.tsx", "utf8").includes(
      'href="/admin"',
    ),
  );
  assert.ok(
    !readFileSync("src/lib/admin-credentials.ts", "utf8").includes("12341234"),
  );
  const page = readFileSync("src/app/admin/page.tsx", "utf8");
  assert.ok(page.includes("!user.isAdmin"));
});


test("editing a product cannot submit or change its immutable public code", () => {
  const { code, ...editable } = product;
  const validUpdate = {
    ...editable,
    id: 12,
    expectedUpdatedAt: new Date().toISOString(),
    expectedStock: 2,
  };
  assert.equal(productUpdateSchema.safeParse(validUpdate).success, true);
  assert.equal(productUpdateSchema.safeParse({ ...validUpdate, code }).success, false);
  const api = readFileSync("src/app/api/admin/products/route.ts", "utf8");
  assert.ok(api.includes("code: current.code"));
});

test("uploaded product photos keep a public WebP thumbnail and large variant", () => {
  const robots = readFileSync("src/app/robots.ts", "utf8");
  const upload = readFileSync("src/app/api/admin/images/route.ts", "utf8");
  const delivery = readFileSync("src/app/api/product-images/[id]/route.ts", "utf8");
  const variants = readFileSync("src/lib/receipt-image.ts", "utf8");
  const imageUrl = readFileSync("src/lib/image-url.ts", "utf8");
  assert.ok(robots.includes("/api/product-images/"));
  assert.ok(!robots.includes("host:"));
  assert.ok(upload.includes("WEBP_DATA_URL"));
  assert.ok(upload.includes("version: 2"));
  assert.ok(delivery.includes('searchParams.get("size") === "small"'));
  assert.ok(variants.includes("compressProductImageVariants"));
  assert.ok(imageUrl.includes('variant === "thumb" ? "small" : "large"'));
});

test("FAQ, terms and privacy pages are server-rendered and included in sitemap/footer", () => {
  for (const route of ["faq", "terms", "privacy"]) {
    const page = readFileSync(`src/app/${route}/page.tsx`, "utf8");
    assert.ok(!page.startsWith('"use client"'), `${route} should render on the server`);
    assert.ok(page.includes("export const metadata"));
    assert.ok(page.includes("alternates: { canonical:"));
    assert.ok(readFileSync("src/app/sitemap.ts", "utf8").includes(`/${route}`));
    assert.ok(readFileSync("src/components/Footer.tsx", "utf8").includes(`"/${route}"`));
  }
  assert.ok(readFileSync("src/app/faq/page.tsx", "utf8").includes('"@type": "FAQPage"'));
});

test("catalog spelling corrections match the requested product codes", () => {
  const catalog = JSON.parse(readFileSync("src/data/catalog.json", "utf8"));
  assert.ok(catalog.find((item: { code: number }) => item.code === 13).name.includes("کیبورد دوطرفه"));
  assert.ok(catalog.find((item: { code: number }) => item.code === 17).name.includes("بزرگ‌نمایی"));
  const migration = readFileSync("drizzle/0002_product_name_corrections.sql", "utf8");
  assert.ok(migration.includes("code = 13"));
  assert.ok(migration.includes("code = 17"));
});

test("nationwide delivery wording explains that fee and ETA are confirmed before approval", () => {
  const checkout = readFileSync("src/app/checkout/page.tsx", "utf8");
  const product = readFileSync("src/app/products/[code]/page.tsx", "utf8");
  const policy = readFileSync("src/app/shipping-and-warranty/page.tsx", "utf8");
  const orderDetail = readFileSync("src/app/orders/[id]/page.tsx", "utf8");
  assert.ok(checkout.includes("ارسال به سراسر کشور"));
  assert.ok(checkout.includes("هزینه و زمان تقریبی تحویل"));
  assert.ok(product.includes("ارسال به سراسر کشور با هماهنگی فروشگاه"));
  assert.ok(policy.includes("هزینه، زمان تقریبی و روش ارسال باید پیش از نهایی کردن سفارش مشخص شود"));
  assert.ok(orderDetail.includes("ارسال به شهر مقصد (با هماهنگی)"));
  assert.ok(!orderDetail.includes("ارسال با پیک"));
});
