"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { faNum } from "@/lib/format";
import { savePendingCartProduct } from "@/lib/cart-storage";
import type { ProductForCard } from "@/components/ProductCard";
import { MinusIcon, PlusIcon } from "@/components/icons";

/** Big add-to-cart control for the product page (same login/stock rules as the card). */
export default function AddToCartPanel({ product }: { product: ProductForCard }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addItem, updateQuantity, getQuantity, showToast, ready } = useCart();
  const qty = getQuantity(product.id);
  const outOfStock = product.stock <= 0;
  const limit = qty >= Math.min(product.stock, 99);
  const canPurchase = product.canPurchase !== false;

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
      <button onClick={add} disabled={outOfStock || !canPurchase || authLoading || !ready} className="dk-btn dk-btn-red !py-3.5 !text-base">
        {outOfStock ? "ناموجود" : user || authLoading ? "افزودن به سبد خرید" : "ورود و افزودن به سبد خرید"}
      </button>
    );
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-1.5" role="group" aria-label="تعداد">
        <button onClick={add} disabled={limit || outOfStock} aria-label="افزودن یک عدد" className="grid h-11 w-11 place-items-center rounded-lg bg-[var(--surface)] text-emerald-700 shadow-sm disabled:opacity-30"><PlusIcon className="h-5 w-5" /></button>
        <span aria-live="polite" className="text-lg font-black text-emerald-700">{faNum(qty)} عدد در سبد</span>
        <button onClick={() => updateQuantity(product.id, qty - 1)} aria-label="کم کردن یک عدد" className="grid h-11 w-11 place-items-center rounded-lg bg-[var(--surface)] text-rose-600 shadow-sm"><MinusIcon className="h-5 w-5" /></button>
      </div>
      <Link href="/cart" className="dk-btn dk-btn-red">مشاهده سبد خرید و تکمیل خرید</Link>
    </div>
  );
}
