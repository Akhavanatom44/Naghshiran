"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { faNum, STORE_PHONE_TEL } from "@/lib/format";
import { savePendingCartProduct } from "@/lib/cart-storage";
import ProductImage from "@/components/ProductImage";
import { MinusIcon, PlusIcon } from "@/components/icons";

export type ProductForCard = {
  id: number;
  code: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  category?: string;
  canPurchase?: boolean;
  originalPrice?: number;
  discountPercent?: number;
};

export default function ProductCard({ product, index = 0, compact = false }: { product: ProductForCard; index?: number; compact?: boolean }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { addItem, updateQuantity, getQuantity, showToast, ready: cartReady } = useCart();
  const qty = getQuantity(product.id);
  // Instruments without a set price show "استعلام قیمت" and cannot be ordered.
  const priceOnRequest = product.price <= 0;
  const outOfStock = product.stock <= 0;
  const canPurchase = product.canPurchase !== false;
  const atStockLimit = qty >= Math.min(product.stock, 99);
  const hasDiscount = !outOfStock && Boolean(product.discountPercent) && Boolean(product.originalPrice);

  const addOne = () => {
    if (!canPurchase) {
      showToast("برای فعال‌سازی خرید، ابتدا کاتالوگ را به پایگاه داده متصل کنید");
      return;
    }
    if (authLoading || !cartReady || outOfStock || atStockLimit) return;
    const item = { productId: product.id, code: product.code, name: product.name, price: product.price, imageUrl: product.imageUrl, stock: product.stock };
    if (!user) {
      savePendingCartProduct(item);
      // The query string is a fallback if sessionStorage is blocked; the
      // post-auth handler re-fetches price and stock from the server.
      router.push(`/login?next=%2F&add=${product.code}`);
      return;
    }
    addItem(item, 1);
    showToast(`«${product.name}» به سبد خرید اضافه شد`);
  };

  return (
    <article className={`group dk-card ${compact ? "dk-card-compact" : ""}`}>
      <Link href={`/products/${product.code}`} className="dk-card-img" aria-label={`مشاهده ${product.name}`}>
        {hasDiscount && <span className="dk-badge">{faNum(product.discountPercent!)}٪</span>}
        {outOfStock && <span className="dk-soldout">ناموجود</span>}
        <ProductImage
          code={product.code}
          name={product.name}
          imageUrl={product.imageUrl}
          loading={index < 8 ? "eager" : "lazy"}
          className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-1">
        {product.category && <span className="text-[10px] font-extrabold tracking-wide text-[var(--brand-ink)]">{product.category}</span>}
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[13px] font-extrabold leading-[1.3rem] text-[var(--ink)]"><Link href={`/products/${product.code}`} className="hover:text-[var(--brand-ink)]">{product.name}</Link></h3>
        {!outOfStock && product.stock <= 3 && <span className="text-[11px] font-bold text-rose-600">تنها {faNum(product.stock)} عدد در انبار</span>}
        <div className="mt-auto min-h-[3.2rem] pt-1 text-left" dir="ltr">
          {priceOnRequest ? (
            <span className="block text-right text-sm font-black text-[var(--ink)]" dir="rtl">استعلام قیمت</span>
          ) : (
            <>
              {hasDiscount && <del className="block text-xs text-[var(--muted)]" dir="rtl" aria-label="قیمت قبل از تخفیف">{faNum(product.originalPrice!)}</del>}
              <span className="text-[17px] font-black text-[var(--ink)]">{faNum(product.price)} <small className="text-[11px] font-bold text-[var(--muted)]">تومان</small></span>
              {hasDiscount && <span className="block text-right text-[11px] font-bold text-emerald-600" dir="rtl">{faNum(product.originalPrice! - product.price)} تومان سود شما</span>}
            </>
          )}
        </div>
        {priceOnRequest ? (
          <a href={STORE_PHONE_TEL} aria-label={`استعلام قیمت ${product.name}`} className="dk-btn dk-btn-line">تماس برای استعلام قیمت</a>
        ) : qty === 0 ? (
          <button onClick={addOne} disabled={outOfStock || !canPurchase || authLoading || !cartReady} aria-label={`خرید محصول ${product.name}`}
            title={!user ? "برای خرید، ابتدا وارد شوید یا ثبت‌نام کنید" : "افزودن به سبد خرید"} className="dk-btn dk-btn-red">
            {outOfStock ? "ناموجود" : "افزودن به سبد خرید"}
          </button>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-1" role="group" aria-label={`تعداد ${product.name}`}>
            <button onClick={addOne} disabled={!canPurchase || authLoading || !cartReady || atStockLimit || outOfStock} aria-label={`افزودن یک عدد ${product.name}`} className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface)] text-emerald-700 shadow-sm disabled:opacity-30">
              <PlusIcon className="h-5 w-5" />
            </button>
            <span aria-live="polite" className="text-base font-black text-emerald-800">{faNum(qty)}</span>
            <button onClick={() => updateQuantity(product.id, qty - 1)} aria-label={`کم کردن یک عدد ${product.name}`} className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--surface)] text-rose-600 shadow-sm">
              <MinusIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
