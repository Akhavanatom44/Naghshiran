"use client";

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
      <div className="dk-card-img">
        {hasDiscount && <span className="dk-badge">{faNum(product.discountPercent!)}٪</span>}
        {outOfStock && <span className="dk-soldout">ناموجود</span>}
        <ProductImage
          code={product.code}
          name={product.name}
          imageUrl={product.imageUrl}
          loading={index < 8 ? "eager" : "lazy"}
          className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-1">
        {product.category && <span className="text-[10px] font-bold text-slate-400">{product.category}</span>}
        <h3 className="line-clamp-2 min-h-[2.6rem] text-[13px] font-extrabold leading-[1.3rem] text-slate-800">{product.name}</h3>
        {!outOfStock && product.stock <= 3 && <span className="text-[11px] font-bold text-rose-600">تنها {faNum(product.stock)} عدد در انبار</span>}
        <div className="mt-auto min-h-[3.2rem] pt-1 text-left" dir="ltr">
          {priceOnRequest ? (
            <span className="block text-right text-sm font-black text-slate-700" dir="rtl">استعلام قیمت</span>
          ) : (
            <>
              {hasDiscount && <del className="block text-xs text-slate-400" dir="rtl" aria-label="قیمت قبل از تخفیف">{faNum(product.originalPrice!)}</del>}
              <span className="text-[17px] font-black text-slate-900">{faNum(product.price)} <small className="text-[11px] font-bold text-slate-500">تومان</small></span>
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
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-50 p-1" role="group" aria-label={`تعداد ${product.name}`}>
            <button onClick={addOne} disabled={!canPurchase || authLoading || !cartReady || atStockLimit || outOfStock} aria-label={`افزودن یک عدد ${product.name}`} className="grid h-9 w-9 place-items-center rounded-lg bg-[#fff] text-emerald-700 shadow-sm disabled:opacity-30">
              <PlusIcon className="h-5 w-5" />
            </button>
            <span aria-live="polite" className="text-base font-black text-emerald-800">{faNum(qty)}</span>
            <button onClick={() => updateQuantity(product.id, qty - 1)} aria-label={`کم کردن یک عدد ${product.name}`} className="grid h-9 w-9 place-items-center rounded-lg bg-[#fff] text-rose-600 shadow-sm">
              <MinusIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
