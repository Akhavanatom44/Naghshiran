"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { faNum, STORE_PHONE_TEL } from "@/lib/format";
import { savePendingCartProduct } from "@/lib/cart-storage";
import ProductImage from "@/components/ProductImage";
import FavoriteButton from "@/components/FavoriteButton";
import { CartIcon, MinusIcon, PlusIcon } from "@/components/icons";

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
    <article
      className={`pc ${compact ? "compact" : ""} ${!compact && index < 12 ? "pc-in" : ""}`}
      style={{ ["--i" as string]: Math.min(index, 12) }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
    >
      <FavoriteButton code={product.code} name={product.name} />
      <Link href={`/products/${product.code}`} className="pc-img" aria-label={`مشاهده ${product.name}`}>
        {hasDiscount && <span className="pc-tag">{faNum(product.discountPercent!)}٪ تخفیف</span>}
        {outOfStock && <span className="pc-tag off">ناموجود</span>}
        <ProductImage
          code={product.code}
          name={product.name}
          imageUrl={product.imageUrl}
          loading={index < 4 ? "eager" : "lazy"}
          className="pc-im"
        />
      </Link>
      <div className="pc-body">
        {product.category && <span className="pc-cat">{product.category}</span>}
        <h3 className="pc-name"><Link href={`/products/${product.code}`}>{product.name}</Link></h3>
        {!outOfStock && product.stock <= 3 && <span className="pc-low">تنها {faNum(product.stock)} عدد در انبار</span>}
        <div className="pc-price">
          {priceOnRequest ? (
            <span className="pc-ask">استعلام قیمت</span>
          ) : (
            <>
              {hasDiscount && <div className="pc-old"><del aria-label="قیمت قبل از تخفیف">{faNum(product.originalPrice!)}</del><em>{faNum(product.discountPercent!)}٪</em></div>}
              <div className="pc-now">{faNum(product.price)}<small>تومان</small></div>
              {hasDiscount && <div className="pc-save">{faNum(product.originalPrice! - product.price)} تومان سود شما</div>}
            </>
          )}
        </div>
        {priceOnRequest ? (
          <a href={STORE_PHONE_TEL} aria-label={`استعلام قیمت ${product.name}`} className="pc-btn line">تماس برای استعلام قیمت</a>
        ) : qty === 0 ? (
          <button onClick={addOne} disabled={outOfStock || !canPurchase || authLoading || !cartReady} aria-label={`خرید محصول ${product.name}`}
            title={!user ? "برای خرید، ابتدا وارد شوید یا ثبت‌نام کنید" : "افزودن به سبد خرید"} className="pc-btn">
            {!outOfStock && <CartIcon className="h-[18px] w-[18px]" />}{outOfStock ? "ناموجود" : "افزودن به سبد خرید"}
          </button>
        ) : (
          <div className="pc-step" role="group" aria-label={`تعداد ${product.name}`}>
            <button onClick={addOne} disabled={!canPurchase || authLoading || !cartReady || atStockLimit || outOfStock} aria-label={`افزودن یک عدد ${product.name}`}>
              <PlusIcon className="h-5 w-5" />
            </button>
            <b aria-live="polite">{faNum(qty)}</b>
            <button onClick={() => updateQuantity(product.id, qty - 1)} aria-label={`کم کردن یک عدد ${product.name}`}>
              <MinusIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
