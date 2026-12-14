import Link from "next/link";
import Image from "next/image";
import { type Product, STOCK, money, unitLabel, variantsFor } from "@/lib/products";
import { AddToOrder } from "./client";

export function StockBadge({ p, withLead = false, className = "" }: { p: Product; withLead?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[14px] text-muted ${className}`}>
      <span className={`size-2 shrink-0 rounded-full ${STOCK[p.stock].tone}`} aria-hidden />
      <span>
        <span className="font-medium text-ink">{STOCK[p.stock].label}</span>
        {withLead ? <> · {p.leadTime}</> : null}
      </span>
    </span>
  );
}

export function Price({ p, className = "" }: { p: Product; className?: string }) {
  if (p.price === undefined) return <span className={`font-semibold ${className}`}>Price on request</span>;
  return (
    <span className={`tabular-nums ${className}`}>
      <span className="font-semibold text-ink">
        {p.category === "machines" ? "From " : ""}
        {money(p.price)}
      </span>
      <span className="text-muted"> / {unitLabel(p)} ex. VAT</span>
    </span>
  );
}

const meta = (p: Product) =>
  [p.origin, p.process, p.category === "coffee" ? `Packs: ${variantsFor(p).map((v) => v.label).join(", ")}` : null]
    .filter(Boolean)
    .join(" · ");

/** List-view row on the shop page: SKU, stock, price and quantity for buyers who want the detail. */
export function ProductCard({ p }: { p: Product; layout?: "row" }) {
  return (
      <article className="grid grid-cols-[5.5rem_1fr] gap-4 border-b border-line py-4 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center sm:gap-6">
        <Link href={`/shop/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-[var(--radius-media)] bg-surface">
          <Image src={p.image} alt={p.imageAlt} fill sizes="104px" className="object-cover" />
        </Link>
        <div className="min-w-0">
          <p className="text-[13px] tabular-nums text-muted">SKU {p.sku}</p>
          <Link href={`/shop/${p.slug}`} className="mt-0.5 block font-semibold leading-snug hover:underline">
            {p.name}
          </Link>
          <p className="mt-0.5 line-clamp-1 text-[14px] text-muted">{meta(p)}</p>
          <StockBadge p={p} className="mt-1.5" />
          <div className="mt-3 sm:hidden">
            <Price p={p} className="block text-[16px]" />
            <div className="mt-2">
              <AddToOrder p={p} />
            </div>
          </div>
        </div>
        <div className="hidden w-[17rem] text-right sm:block">
          <Price p={p} className="block" />
          <div className="mt-2">
            <AddToOrder p={p} />
          </div>
        </div>
      </article>
  );
}
