import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import type { ProductForCard } from "@/components/ProductCard";
import { faNum } from "@/lib/format";

/** "Deal of the moment": the biggest real discount in stock, with a lit, animated frame. */
export default function DealSpotlight({ product }: { product: ProductForCard }) {
  const saved = (product.originalPrice ?? product.price) - product.price;
  return (
    <article className="deal nq-dark">
      <span className="deal-flag"><i />پیشنهاد ویژه نقشیران</span>
      <Link href={`/products/${product.code}`} className="deal-img" aria-label={`مشاهده ${product.name}`}>
        <span className="deal-off">{faNum(product.discountPercent ?? 0)}٪<small>تخفیف</small></span>
        <ProductImage code={product.code} name={product.name} imageUrl={product.imageUrl} width={400} height={400} loading="eager" className="deal-im" />
      </Link>
      <div className="deal-body">
        <span className="deal-cat">{product.category}</span>
        <h3 className="deal-name"><Link href={`/products/${product.code}`}>{product.name}</Link></h3>
      </div>
      <div className="deal-buy">
        <span className="deal-price-caption">قیمت و سود شما</span>
        <div className="deal-price">
          {product.originalPrice ? <del>{faNum(product.originalPrice)}</del> : null}
          <b>{faNum(product.price)}<small>تومان</small></b>
          {saved > 0 && <em>{faNum(saved)} تومان سود شما</em>}
        </div>
        <Link href={`/products/${product.code}`} className="pc-btn big">مشاهده و خرید</Link>
      </div>
    </article>
  );
}
