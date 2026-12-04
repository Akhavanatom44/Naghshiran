"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { faNum } from "@/lib/format";
import { savePendingCartProduct } from "@/lib/cart-storage";
import type { ProductForCard } from "@/components/ProductCard";
import { CartIcon, MinusIcon, PlusIcon } from "@/components/icons";

/** Add-to-cart control for the product page (same login/stock rules as the card). `bar` is the compact mobile version. */
export default function AddToCartPanel({ product, variant = "panel" }: { product: ProductForCard; variant?: "panel" | "bar" }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addItem, updateQuantity, getQuantity, showToast, ready } = useCart();
  const qty = getQuantity(product.id);
  const outOfStock = product.stock <= 0;
  const limit = qty >= Math.min(product.stock, 99);
  const canPurchase = product.canPurchase !== false;
  const big = variant === "panel" ? "big" : "";

  const add = () => {
    if (!canPurchase) return showToast("خرید آنلاین موقتاً فعال نیست؛ با فروشگاه تماس بگیرید");
    if (authLoading || !ready || outOfStock || limit) return;
    const item = { productId: product.id, code: product.code, name: product.name, price: product.price, imageUrl: product.imageUrl, stock: product.stock };
    if (!user) {
      savePendingCartProduct(item);
      router.push(`/login?next=%2Fproducts%2F${product.code}&add=${product.code}`);
      return;
    }
    addItem(item, 1);
    showToast(`«${product.name}» به سبد خرید اضافه شد`);
  };

  if (qty === 0)
    return (
      <button onClick={add} disabled={outOfStock || !canPurchase || authLoading || !ready} className={`pc-btn ${big}`}>
        {!outOfStock && <CartIcon className="h-5 w-5" />}
        {outOfStock ? "ناموجود" : user || authLoading ? "افزودن به سبد خرید" : "ورود و افزودن به سبد"}
      </button>
    );
  return (
    <div className={variant === "panel" ? "pdp-added" : "pdp-added bar"}>
      <div className={`pc-step ${big}`} role="group" aria-label="تعداد">
        <button onClick={add} disabled={limit || outOfStock} aria-label="افزودن یک عدد"><PlusIcon className="h-5 w-5" /></button>
        <b aria-live="polite">{faNum(qty)}{variant === "panel" ? " عدد در سبد" : ""}</b>
        <button onClick={() => updateQuantity(product.id, qty - 1)} aria-label="کم کردن یک عدد"><MinusIcon className="h-5 w-5" /></button>
      </div>
      <Link href="/cart" className={`pc-btn ${big}`}>{variant === "panel" ? "مشاهده سبد خرید و تکمیل خرید" : "سبد خرید"}</Link>
    </div>
  );
}
