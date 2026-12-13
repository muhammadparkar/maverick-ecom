import Link from "next/link";
import Image from "next/image";
import { type Product, type Roast, gbp, unitLabel } from "@/lib/products";
import { QuickAdd } from "./client";

/** Coffee bean mark. */
export function Bean({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <ellipse cx="12" cy="12" rx="7" ry="10" transform="rotate(35 12 12)" fill="currentColor" />
      <path d="M8.6 18.2c3-2.2 1-6.4 3.9-9 1.2-1.1 2.4-1.5 3.2-1.6" fill="none" stroke="var(--color-espresso)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

const ROAST_COLOURS = ["#c9a27a", "#a5734a", "#7a4b2c", "#4e2e1b", "#2a1810"];
const ROAST_LEVEL: Record<Roast, number> = { Light: 2, Medium: 3, Dark: 5 };

/** Roast level as five swatches in real bean colours, light to dark. */
export function RoastScale({ roast, dark, label, className = "" }: { roast: Roast; dark?: boolean; label?: boolean; className?: string }) {
  const level = ROAST_LEVEL[roast];
  return (
    <span className={`flex items-center gap-2 whitespace-nowrap ${className}`} title={`${roast} roast`} aria-label={`${roast} roast`}>
      <span className="flex gap-0.5" aria-hidden>
        {ROAST_COLOURS.map((c, i) => (
          <span key={c} className={`rounded-[3px] ${label ? "h-2.5 w-5" : "h-2 w-3 sm:h-2.5 sm:w-5"} ${dark ? "ring-1 ring-cream/10" : ""}`} style={{ background: c, opacity: i < level ? 1 : 0.2 }} />
        ))}
      </span>
      <span className={`text-[15px] ${label ? "" : "hidden sm:inline"} ${dark ? "text-cream/75" : "text-muted"}`}>{roast} roast</span>
    </span>
  );
}

export function Price({ p, className = "" }: { p: Product; className?: string }) {
  if (p.price === undefined) return <span className={className}>Price on request</span>;
  return (
    <span className={`tabular-nums ${className}`}>
      <span className="font-semibold">
        {p.category === "machines" ? "From " : ""}
        {gbp(p.price)}
      </span>
      <span className="opacity-70"> / {unitLabel(p)}</span>
    </span>
  );
}

export function ProductCard({ p, dark }: { p: Product; dark?: boolean }) {
  const soft = dark ? "text-cream/75" : "text-muted";
  const detail = p.notes?.join(", ") ?? p.blend?.join(", ") ?? p.specs?.slice(0, 2).map(([, v]) => v).join(" · ");
  return (
    // Grid rows stretch cards to equal height; the bottom block (roast, price, button) is pinned with mt-auto,
    // so prices and buttons line up across a row however many lines the names or notes take.
    <article className="reveal group flex h-full flex-col">
      <Link href={`/shop/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] bg-roast">
        <Image
          src={p.image}
          alt={p.imageAlt}
          fill
          sizes="(min-width:1024px) 25vw, 50vw"
          className="object-cover transition-transform duration-[400ms] group-hover:scale-[1.03]"
        />
        {p.tag && <span className="absolute left-[10px] top-[10px] rounded-[var(--radius-tag)] bg-copper px-2 py-0.5 text-[13px] font-semibold text-ink sm:px-2.5 sm:py-1 sm:text-[14px]">{p.tag}</span>}
      </Link>
      <Link href={`/shop/${p.slug}`} className="display mt-3 line-clamp-2 text-[1.15rem] leading-[1.15] underline-offset-4 hover:underline sm:mt-4 sm:text-2xl">
        {p.name}
      </Link>
      {/* Phones: one quiet line. Larger screens: origin with process, then notes. */}
      <p className={`mt-1 line-clamp-1 text-[14px] sm:line-clamp-2 sm:text-[15px] ${soft}`}>
        {p.origin}
        <span className="hidden sm:inline">{p.process ? ` · ${p.process}` : ""}</span>
      </p>
      {detail && <p className={`mt-1.5 hidden line-clamp-2 sm:block ${p.notes ? "italic" : ""}`}>{detail}</p>}
      <div className="mt-auto pt-3 sm:pt-4">
        <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-start sm:justify-start">
          <Price p={p} className="block text-[15px] sm:order-2 sm:text-lg" />
          {p.roast && <RoastScale roast={p.roast} dark={dark} className="sm:order-1" />}
        </div>
        <div className="mt-3">
          <QuickAdd p={p} dark={dark} />
        </div>
      </div>
    </article>
  );
}
