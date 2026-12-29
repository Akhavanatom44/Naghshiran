import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import sharp from "sharp";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ProductCatalog from "../src/components/ProductCatalog";
import ProductImage from "../src/components/ProductImage";
import { RECEIPT_MAX_CHARS } from "../src/lib/receipt-image";
import {
  addCartItem,
  setCartQuantity,
  sanitizeCart,
  reconcileCart,
} from "../src/lib/cart-utils";
import { safeNextPath } from "../src/lib/safe-next-path";
import { sellingPrice, presentProduct } from "../src/lib/product-pricing";
import { checkoutSchema, checkoutHash } from "../src/lib/checkout";
import {
  pendingProductCode,
  savePendingCartProduct,
} from "../src/lib/cart-storage";
import { resolveSessionSecret } from "../src/lib/auth";
import { CATALOG_PRODUCTS } from "../src/data/catalog";
import { faNum } from "../src/lib/format";

const product = {
  productId: 1,
  code: 212,
  name: "متر",
  price: 1500000,
  stock: 3,
  imageUrl: "/images/catalog/212.webp",
};
test("adding increments exactly one and never exceeds stock", () => {
  let cart = addCartItem([], product);
  assert.equal(cart[0].quantity, 1);
  cart = addCartItem(cart, product);
  assert.equal(cart[0].quantity, 2);
  cart = addCartItem(cart, product, 9);
  assert.equal(cart[0].quantity, 3);
  assert.equal(addCartItem([], { ...product, stock: 0 }).length, 0);
  assert.deepEqual(addCartItem(cart, product, -1), cart);
});
test("invalid/duplicate stored rows are discarded and quantities clamped", () => {
  const item = { ...product, quantity: 999 };
  assert.deepEqual(sanitizeCart([null, item, item, { ...item, price: NaN }]), [
    { ...item, quantity: 3 },
  ]);
  assert.deepEqual(setCartQuantity([{ ...product, quantity: 1 }], 1, 0), []);
  assert.equal(
    setCartQuantity([{ ...product, quantity: 1 }], 1, 2.5)[0].quantity,
    1,
  );
});
test("cart refresh uses product code, current DB ID, selling price and stock", () => {
  const cart = [{ ...product, quantity: 3 }];
  const next = reconcileCart(cart, [
    { ...product, productId: 8, price: 1275000, stock: 2 },
  ]);
  assert.equal(next[0].productId, 8);
  assert.equal(next[0].price, 1275000);
  assert.equal(next[0].quantity, 2);
  assert.equal(reconcileCart(cart, []).length, 0);
});
test("safe return navigation blocks open redirects and auth loops", () => {
  for (const path of [
    "https://evil.test",
    "//evil.test",
    "/\\evil.test",
    "/%5cevil.test",
    "/login",
    "/register",
    "/cart\n",
  ]) {
    assert.equal(safeNextPath(path), "/");
  }
  assert.equal(
    safeNextPath("/orders/12?submitted=1"),
    "/orders/12?submitted=1",
  );
  assert.equal(safeNextPath("/checkout"), "/checkout");
});
test("catalog, cart and checkout share the real discount price", () => {
  // Code 1 is an actual curated storefront offer (20%) in the live catalog.
  const p = presentProduct({
    code: 1,
    price: 1500000,
    imageUrl: "/images/catalog/1.svg",
  });
  assert.equal(p.price, 1200000);
  assert.equal(p.price, sellingPrice(p.code, 1500000));
  assert.equal(p.originalPrice, 1500000);
  assert.equal(p.imageUrl, "/images/products/NQ-001_main.jpg");
  assert.equal(
    presentProduct({ code: 1, price: 1000, imageUrl: "/custom.jpg" }).imageUrl,
    "/custom.jpg",
  );
});
const input = {
  requestKey: crypto.randomUUID(),
  expectedTotal: 1275000,
  items: [{ productId: 1, quantity: 1 }],
  fullName: "کاربر تست",
  phone: "۰۹۱۳۱۱۴۷۸۹۷",
  deliveryMethod: "pickup",
  address: null,
  receiptImage: "data:image/png;base64,aGVsbG8=",
};
test("checkout rejects duplicate rows, SVG receipts, bad phones and missing address", () => {
  const valid = checkoutSchema.parse(input);
  assert.equal(valid.phone, "09131147897");
  assert.equal(
    checkoutSchema.safeParse({
      ...input,
      items: [input.items[0], input.items[0]],
    }).success,
    false,
  );
  assert.equal(
    checkoutSchema.safeParse({
      ...input,
      receiptImage: "data:image/svg+xml;base64,aGVsbG8=",
    }).success,
    false,
  );
  assert.equal(
    checkoutSchema.safeParse({ ...input, phone: "123" }).success,
    false,
  );
  assert.equal(
    checkoutSchema.safeParse({ ...input, deliveryMethod: "ship" }).success,
    false,
  );
});
test("retry fingerprint ignores request key, not changed details", async () => {
  const valid = checkoutSchema.parse(input);
  assert.equal(
    await checkoutHash(valid),
    await checkoutHash({ ...valid, requestKey: crypto.randomUUID() }),
  );
  assert.notEqual(
    await checkoutHash(valid),
    await checkoutHash({ ...valid, fullName: "نام جدید" }),
  );
});
test("catalog product codes are unique, sorted and match the current NQ records", () => {
  const catalog = JSON.parse(readFileSync("src/data/catalog.json", "utf8"));
  const codes = CATALOG_PRODUCTS.map((item) => item.code);
  assert.equal(catalog.length, 93);
  assert.deepEqual(codes, [...codes].sort((a, b) => a - b));
  assert.equal(new Set(codes).size, codes.length);
  for (const item of catalog) {
    assert.match(item.sku, /^NQ-\\d{3}$/);
    assert.ok(item.name.trim(), `Missing name for ${item.sku}`);
    assert.ok(item.description.trim(), `Missing description for ${item.sku}`);
    assert.ok(item.images?.main, `Missing primary photo for ${item.sku}`);
  }
});

test("NQ-001..NQ-008 keep their serial details, stock and product gallery", () => {
  const rawCatalog = JSON.parse(readFileSync("src/data/catalog.json", "utf8"));
  const nq = rawCatalog.filter((item: { sku: string }) => /^NQ-00[1-8]$/.test(item.sku));
  assert.equal(nq.length, 8);
  for (const [index, item] of nq.entries()) {
    const sku = `NQ-00${index + 1}`;
    assert.equal(item.sku, sku);
    assert.equal(item.code, index + 1);
    assert.equal(item.stock, 1, `${sku} must be a single unit`);
    assert.ok(item.description.includes("شماره سریال"), `${sku} must disclose serial field status`);
    for (const imagePath of Object.values(item.images ?? {}) as string[]) {
      assert.ok(imagePath, `Missing gallery image for ${sku}`);
      assert.ok(existsSync(`public${imagePath}`), `Missing ${imagePath}`);
    }
  }
  assert.ok(nq[0].description.includes("1373523"));
  assert.ok(nq[4].description.includes("SD71014"));
  assert.ok(nq[6].description.includes("050861"));
});

test("every catalog code resolves to a real, decodable local main photo", async () => {
  const images = JSON.parse(readFileSync("src/data/catalog-images.json", "utf8"));
  const catalog = JSON.parse(readFileSync("src/data/catalog.json", "utf8"));
  assert.equal(catalog.length, 93);
  for (const p of catalog) {
    const imagePath = `public${images[p.code]}`;
    assert.equal(images[p.code], p.images.main, `Main image map mismatch for ${p.sku}`);
    assert.ok(existsSync(imagePath), `Missing ${p.sku}: ${imagePath}`);
    const metadata = await sharp(imagePath).metadata();
    assert.ok(["jpeg", "webp", "png"].includes(metadata.format ?? ""), `Unexpected format for ${p.sku}`);
    assert.ok(metadata.width && metadata.height, `Unreadable image for ${p.sku}`);
  }
});
test("pending guest click is tab scoped, expires and tolerates blocked storage", () => {
  const values = new Map<string, string>();
  const storage = {
    setItem: (k: string, v: string) => values.set(k, v),
    getItem: (k: string) => values.get(k),
    removeItem: (k: string) => values.delete(k),
  };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { sessionStorage: storage, localStorage: storage },
  });
  assert.equal(savePendingCartProduct(product), true);
  assert.equal(pendingProductCode(), 212);
  values.set(
    "naghshiran-pending-cart-item",
    JSON.stringify({ code: 212, createdAt: Date.now() - 31 * 60000 }),
  );
  assert.equal(pendingProductCode(), null);
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      get sessionStorage() {
        throw new Error("blocked");
      },
      localStorage: storage,
    },
  });
  assert.equal(savePendingCartProduct(product), false);
  assert.equal(pendingProductCode(), null);
});

test("visible homepage introduction and H1 precede the product catalog", () => {
  const markup = renderToStaticMarkup(
    createElement(ProductCatalog, { products: [] }),
  );
  const introIndex = markup.indexOf('id="catalog-intro"');
  const shopIndex = markup.indexOf('id="shop"');
  assert.ok(introIndex >= 0 && introIndex < shopIndex);
  assert.ok(!markup.includes('id="special-offers"'));
  assert.equal((markup.match(/<h1\b/g) ?? []).length, 1);
  assert.ok(markup.includes('id="products-title"'));
  assert.ok(markup.includes("نقشیران؛ فروشگاه تخصصی تجهیزات نقشه‌برداری در اصفهان"));
  assert.ok(markup.includes("همه محصولات"));
});

test("missing image URL starts with the optimized catalog photo", () => {
  const markup = renderToStaticMarkup(
    createElement(ProductImage, {
      code: 223,
      name: "باتری",
      imageUrl: "  ",
    }),
  );
  assert.ok(markup.includes('src="/images/catalog/223.webp"'));
});

test("all product gallery photos decode successfully", async () => {
  const catalog = JSON.parse(readFileSync("src/data/catalog.json", "utf8"));
  for (const product of catalog) {
    for (const [kind, relativePath] of Object.entries(product.images ?? {})) {
      const filePath = `public${relativePath}`;
      assert.ok(existsSync(filePath), `Missing ${kind} image for ${product.sku}`);
      const metadata = await sharp(filePath).metadata();
      assert.ok(metadata.width && metadata.height, `Unreadable ${kind} image for ${product.sku}`);
    }
  }
});

test("session secret resolves without configuration (login must not 503)", async () => {
  const previous = process.env.SESSION_SECRET;
  const encoder = new TextEncoder();
  try {
    delete process.env.SESSION_SECRET;
    const fallback = await resolveSessionSecret();
    assert.ok(
      fallback instanceof Uint8Array && fallback.length > 0,
      "unconfigured secret must still resolve",
    );
    assert.deepEqual(
      await resolveSessionSecret(),
      fallback,
      "secret is stable",
    );

    process.env.SESSION_SECRET = "configured-secret-with-more-than-32-chars!";
    assert.deepEqual(
      await resolveSessionSecret(),
      encoder.encode("configured-secret-with-more-than-32-chars!"),
    );

    // A too-short configured value is ignored instead of breaking login.
    process.env.SESSION_SECRET = "too-short";
    const resilient = await resolveSessionSecret();
    assert.ok(resilient instanceof Uint8Array && resilient.length > 0);
  } finally {
    if (previous === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = previous;
  }
});
test("receipt limit stays under D1's 2 MB per-row cap", () => {
  assert.ok(RECEIPT_MAX_CHARS < 2_000_000);
  const tooLarge = `data:image/jpeg;base64,${"A".repeat(RECEIPT_MAX_CHARS)}`;
  assert.equal(
    checkoutSchema.safeParse({ ...input, receiptImage: tooLarge }).success,
    false,
  );
  assert.equal(
    checkoutSchema.safeParse({
      ...input,
      receiptImage: `data:image/jpeg;base64,${"A".repeat(1000)}`,
    }).success,
    true,
  );
});

test("merchant discounts override curated offers and explicit zero removes them", () => {
  // Code 1 is in special-offers.json: NULL uses the curated 20% offer.
  assert.equal(sellingPrice(1, 1000, null), 800);
  // An explicit zero from the admin panel must override that curated offer.
  assert.equal(sellingPrice(1, 1000, 0), 1000);
  assert.equal(sellingPrice(1, 1000, 25), 750);
  assert.equal(sellingPrice(999999, 999, 17), 829);
  assert.equal(sellingPrice(999999, 999, 150), 10);

  const removed = presentProduct({
    code: 1,
    price: 1000,
    imageUrl: "/api/product-images/custom",
    discountPercent: 0,
  });
  assert.equal(removed.price, 1000);
  assert.equal(removed.discountPercent, 0);
  assert.equal(removed.originalPrice, undefined);
  assert.equal(removed.imageUrl, "/api/product-images/custom");

  const curated = presentProduct({
    code: 1,
    price: 1000,
    imageUrl: "/api/product-images/custom",
    discountPercent: null,
  });
  assert.equal(curated.price, 800);
  assert.equal(curated.originalPrice, 1000);
});

test("both pickup and courier require recipient identity and phone", () => {
  for (const deliveryMethod of ["pickup", "ship"] as const) {
    const data = {
      ...input,
      deliveryMethod,
      address: "اصفهان، خیابان استانداری",
      ...(deliveryMethod === "ship" ? { postalCode: "1234567890" } : {}),
    };
    assert.equal(
      checkoutSchema.safeParse({ ...data, phone: "" }).success,
      false,
    );
    assert.equal(
      checkoutSchema.safeParse({ ...data, fullName: "" }).success,
      false,
    );
    assert.equal(
      checkoutSchema.safeParse({ ...data, phone: "۱۲۳۴" }).success,
      false,
    );
    assert.equal(
      checkoutSchema.safeParse({ ...data, customerNote: null }).success,
      true,
    );
  }
});
