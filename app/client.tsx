"use client";

import { usePathname } from "next/navigation";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  products,
  getProduct,
  variantsFor,
  GRINDS,
  SUBS,
  COMPANY,
  tiersFor,
  tierOff,
  unitLabel,
  gbp,
  priceFor,
  defaultVariant,
  FREE_DELIVERY,
  type Product,
  type Roast,
  type Sub,
} from "@/lib/products";
import { ProductCard } from "./ui";

/* ---------------- Cart ---------------- */

export type Line = { slug: string; variant: string; grind?: string; qty: number };

type Cart = {
  lines: Line[];
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (l: Omit<Line, "qty">, qty?: number, openCart?: boolean) => void;
  setQty: (i: number, qty: number) => void;
  clear: () => void;
  subtotal: number;
  count: number;
  loaded: boolean;
};

const CartCtx = createContext<Cart | null>(null);
export const useCart = () => useContext(CartCtx)!;

const KEY = "maverick-cart-v2";
/** Unit price for a cart line, with the trade price break for the line's total quantity applied. */
export const lineUnit = (l: Line) => {
  const p = getProduct(l.slug);
  if (!p) return 0;
  const mult = variantsFor(p).find((v) => v.id === l.variant)?.mult ?? 1;
  return Math.round(priceFor(p, l.variant) * (1 - tierOff(p, l.qty * mult)) * 100) / 100;
};
const sameLine = (a: Omit<Line, "qty">, b: Omit<Line, "qty">) => a.slug === b.slug && a.variant === b.variant && a.grind === b.grind;

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Hydrate from localStorage after mount (server render has no storage, so this can't be initial state).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved)) setLines(saved.filter((l: Line) => getProduct(l.slug) && l.qty > 0));
    } catch {}
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, loaded]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const add: Cart["add"] = (l, qty = 1, openCart = true) => {
    setLines((ls) => {
      const i = ls.findIndex((x) => sameLine(x, l));
      if (i === -1) return [...ls, { ...l, qty }];
      return ls.map((x, j) => (j === i ? { ...x, qty: Math.min(999, x.qty + qty) } : x));
    });
    if (openCart) setOpen(true);
  };
  const setQty = (i: number, qty: number) =>
    setLines((ls) => (qty <= 0 ? ls.filter((_, j) => j !== i) : ls.map((x, j) => (j === i ? { ...x, qty: Math.min(999, qty) } : x))));

  const subtotal = lines.reduce((s, l) => s + lineUnit(l) * l.qty, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);

  return (
    <CartCtx.Provider value={{ lines, open, setOpen, add, setQty, clear: () => setLines([]), subtotal, count, loaded }}>
      {children}
    </CartCtx.Provider>
  );
}

export function CartButton() {
  const { count, setOpen } = useCart();
  return (
    <button onClick={() => setOpen(true)} className="flex items-center gap-2 text-[15px] text-cream/85 transition hover:text-white" aria-label={`Open cart, ${count} items`}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      Cart
      <span key={count} className={`min-w-6 rounded-[var(--radius-tag)] bg-copper px-1.5 py-0.5 text-center text-[13px] font-semibold text-ink tabular-nums ${count ? "bump" : ""}`}>{count}</span>
    </button>
  );
}

export function DeliveryProgress({ subtotal }: { subtotal: number }) {
  const left = FREE_DELIVERY - subtotal;
  return (
    <div>
      <p className="text-[15px]">
        {left > 0 ? (
          <>
            Add <strong className="tabular-nums">{gbp(left)}</strong> for free next-working-day delivery.
          </>
        ) : (
          <>Free next-working-day delivery on this order.</>
        )}
      </p>
      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-line">
        <div className="h-full origin-left rounded-full bg-copper transition-transform duration-500 ease-[var(--ease-out)]" style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_DELIVERY)})` }} />
      </div>
    </div>
  );
}

export function LineItems({ compact = false }: { compact?: boolean }) {
  const { lines, setQty } = useCart();
  return (
    <ul className="divide-y divide-line">
      {lines.map((l, i) => {
        const p = getProduct(l.slug)!;
        const v = variantsFor(p).find((x) => x.id === l.variant);
        return (
          <li key={`${l.slug}-${l.variant}-${l.grind}`} className="flex gap-4 py-5 first:pt-0">
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[var(--radius-ctl)] bg-surface">
              <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3">
                <Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">
                  {p.name}
                </Link>
                <span className="font-semibold tabular-nums">{gbp(lineUnit(l) * l.qty)}</span>
              </div>
              <p className="text-[15px] text-muted">
                {v?.label}
                {l.grind ? ` · ${l.grind}` : ""}
              </p>
              {!compact ? (
                <div className="mt-3 flex items-center justify-between gap-3">
                  <Stepper small value={l.qty} onChange={(q) => setQty(i, q)} />
                  <button onClick={() => setQty(i, 0)} className="text-[14px] text-muted transition-colors hover:text-ink">
                    Remove
                  </button>
                </div>
              ) : (
                <p className="text-[15px] text-muted">Qty {l.qty}</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CartDrawer() {
  const { lines, open, setOpen, subtotal } = useCart();
  return (
    <div className="drawer fixed inset-0 z-50" data-open={open} aria-hidden={!open}>
      <div onClick={() => setOpen(false)} className={`absolute inset-0 bg-espresso/60 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-hidden bg-paper sm:rounded-l-[var(--radius-media)] transition-transform ${open ? "translate-x-0 duration-[400ms] ease-[var(--ease-drawer)]" : "translate-x-full duration-[250ms] ease-[var(--ease-out)]"}`}
      >
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="display text-3xl">Your order</h2>
          <button onClick={() => setOpen(false)} className="text-[15px] text-muted hover:text-ink" aria-label="Close cart">
            Close
          </button>
        </div>
        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="display text-3xl">Your order is empty</p>
            <p className="text-muted">Most cafés start with the Maverick House Blend in 5 kg bags.</p>
            <Link href="/shop?cat=coffee" onClick={() => setOpen(false)} className="btn mt-2 bg-ink px-6 py-3.5 text-cream hover:bg-roast">
              Shop coffee
            </Link>
          </div>
        ) : (
          <>
            <div className="mx-6 border-b border-line pb-5">
              <DeliveryProgress subtotal={subtotal} />
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <LineItems />
            </div>
            <div className="mx-6 border-t border-line py-5">
              <div className="flex justify-between text-lg font-semibold">
                <span>Subtotal</span>
                <span className="tabular-nums">{gbp(subtotal)}</span>
              </div>
              <p className="mt-1 text-[15px] text-muted">Excludes VAT. Delivery calculated at checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn mt-4 flex w-full justify-center bg-ink py-4 text-cream transition hover:bg-roast">
                Checkout
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function Stepper({ value, onChange, small }: { value: number; onChange: (n: number) => void; small?: boolean }) {
  return (
    <div className={`inline-flex shrink-0 items-center overflow-hidden rounded-[var(--radius-ctl)] border border-line bg-paper ${small ? "h-10" : "h-12"}`}>
      <button type="button" onClick={() => onChange(value - 1)} className="h-full w-8 text-lg text-muted hover:bg-surface hover:text-ink" aria-label="Decrease quantity">
        −
      </button>
      <span className="w-7 text-center tabular-nums" aria-live="polite">
        {value}
      </span>
      <button type="button" onClick={() => onChange(value + 1)} className="h-full w-8 text-lg text-muted hover:bg-surface hover:text-ink" aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}

/* ---------------- Buying ---------------- */

/** Quantity + Add, used on cards and list rows. Adds the default pack without opening the cart. */
export function AddToOrder({ p, compact }: { p: Product; compact?: boolean }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (p.price === undefined)
    return (
      <Link href={`/shop/${p.slug}#quote`} className="flex h-10 w-full items-center justify-center rounded-[var(--radius-ctl)] border border-ink text-[14px] font-semibold transition hover:bg-ink hover:text-white">
        Request a quote
      </Link>
    );
  const v = defaultVariant(p);
  const label = variantsFor(p).find((x) => x.id === v)!.label;
  // Both labels share one grid cell and crossfade, so the button never changes size.
  const layer = "col-start-1 row-start-1 transition-[opacity,filter] duration-200 ease-[ease]";
  return (
    <div className="flex gap-1.5">
      {/* On narrow phone cards the stepper is hidden; quantity is set on the product page or in the cart. */}
      <div className={compact ? "hidden sm:block" : ""}>
        <Stepper small value={qty} onChange={(n) => setQty(Math.max(1, Math.min(999, n)))} />
      </div>
      <button
        onClick={() => {
          add({ slug: p.slug, variant: v, grind: p.category === "coffee" ? "Whole bean" : undefined }, qty, false);
          setAdded(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => setAdded(false), 1400);
        }}
        className="grid h-10 min-w-0 flex-1 place-items-center rounded-[var(--radius-ctl)] bg-ink px-2 text-[14px] font-semibold text-white transition hover:bg-roast"
        aria-label={`Add ${qty} × ${p.name}, ${label}, to order`}
      >
        <span className={`${layer} ${added ? "opacity-0 blur-[2px]" : "opacity-100"}`}>{compact ? <>Add<span className="sm:hidden"> to order</span></> : `Add ${label}`}</span>
        <span className={`${layer} ${added ? "opacity-100" : "opacity-0 blur-[2px]"}`} aria-hidden={!added}>
          Added ✓
        </span>
        <span className="sr-only" aria-live="polite">
          {added ? `${p.name} added to your order` : ""}
        </span>
      </button>
    </div>
  );
}

/** Trade price breaks, with the row that applies to the current quantity highlighted. */
export function BuyBox({ p }: { p: Product }) {
  const { add } = useCart();
  const [variant, setVariant] = useState(defaultVariant(p));
  const [grind, setGrind] = useState<string>(GRINDS[0]);
  const [qty, setQty] = useState(1);
  const line = { slug: p.slug, variant, grind: p.category === "coffee" ? grind : undefined, qty };
  const unit = lineUnit(line);
  const units = qty * (variantsFor(p).find((v) => v.id === variant)?.mult ?? 1);
  const off = tierOff(p, units);
  // Phones: once the main add row scrolls away, a compact bar keeps the purchase in reach.
  const mainRow = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = mainRow.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (p.price === undefined)
    return (
      <div id="quote" className="scroll-mt-24 space-y-3">
        <p>Priced per installation. Our trade desk will quote, arrange a demo and survey your site.</p>
        <a
          href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(`Quote request: ${p.name} (${p.sku})`)}`}
          className="flex h-12 items-center justify-center rounded-[var(--radius-ctl)] bg-ink font-semibold text-white transition hover:bg-roast"
        >
          Request a quote
        </a>
        <p className="text-[14px] text-muted">
          Or call the trade desk on <a href={COMPANY.phoneHref} className="text-ink underline underline-offset-2">{COMPANY.phone}</a>.
        </p>
      </div>
    );

  const tiers = tiersFor(p);
  const tierIdx = tiers.reduce((a, t, i) => (units >= t.min ? i : a), 0);
  const next = tiers[tierIdx + 1];
  const ul = unitLabel(p);
  const plural = (n: number) => (n === 1 || ul === "kg" ? `${n} ${ul}` : `${n} ${ul}s`);
  const variantLabel = variantsFor(p).find((v) => v.id === variant)?.label;
  const LABEL = "text-[14px] font-semibold";

  return (
    <div className="space-y-7">
      {p.category !== "machines" && (
        <fieldset>
          <legend className={`${LABEL} mb-2.5`}>Pack size</legend>
          {/* Segmented control: outer radius 10 = inner 6 + 4 padding */}
          <div className="grid grid-cols-3 gap-1 rounded-[10px] bg-surface p-1">
            {variantsFor(p).map((v) => (
              <label
                key={v.id}
                className="flex cursor-pointer flex-col items-center justify-center rounded-[var(--radius-ctl)] px-2 py-2.5 text-center text-muted transition-colors hover:text-ink has-[:checked]:bg-paper has-[:checked]:text-ink has-[:checked]:shadow-[0_1px_3px_rgb(26_21_18/0.12)] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-copper"
              >
                <input type="radio" name="variant" value={v.id} checked={variant === v.id} onChange={() => setVariant(v.id)} className="sr-only" />
                <span className="whitespace-nowrap font-semibold">{v.label}</span>
                <span className="whitespace-nowrap text-[13px] tabular-nums">{gbp(priceFor(p, v.id))}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {p.category === "coffee" && (
        <fieldset>
          <legend className={`${LABEL} mb-2.5`}>
            Grind <span className="font-normal text-muted">· {grind}</span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {GRINDS.map((g) => (
              <label
                key={g}
                className="cursor-pointer rounded-full border border-line px-3.5 py-1.5 text-[14px] transition-colors hover:border-ink/40 has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-copper"
              >
                <input type="radio" name="grind" value={g} checked={grind === g} onChange={() => setGrind(g)} className="sr-only" />
                {g}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <p className={LABEL}>Trade price</p>
          <p className="text-right text-[14px] text-muted" aria-live="polite">
            {next ? (
              <>
                Add <span className="font-semibold text-ink">{plural(next.min - units)}</span> for {Math.round(next.off * 100)}% off
              </>
            ) : (
              <span className="font-semibold text-copper-dark">Best trade price applied</span>
            )}
          </p>
        </div>
        <ol className="grid grid-cols-3 gap-2">
          {tiers.map((t, i) => (
            <li key={t.label} className={i === tierIdx ? "text-ink" : "text-muted"} aria-current={i === tierIdx ? "true" : undefined}>
              <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                <span
                  className={`block h-full origin-left rounded-full bg-copper transition-transform duration-500 ease-[var(--ease-out)] ${i <= tierIdx ? "scale-x-100" : "scale-x-0"}`}
                  style={{ transitionDelay: i <= tierIdx ? `${i * 90}ms` : "0ms" }}
                />
              </span>
              <span className="mt-2 block text-[13px]">{t.label}</span>
              <span className="block font-semibold tabular-nums">
                {gbp(Math.round(p.price! * (1 - t.off) * 100) / 100)}
                <span className="font-normal text-muted"> / {ul}</span>
              </span>
              {t.off > 0 && <span className="block text-[13px] text-copper-dark">−{Math.round(t.off * 100)}%</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="border-t border-line pt-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[14px] text-muted">Total ex. VAT</p>
            <p key={unit * qty} className="tick text-[2rem] font-semibold leading-tight tabular-nums">{gbp(unit * qty)}</p>
          </div>
          <p className="pb-1 text-right text-[14px] text-muted">
            {qty} × {variantLabel ?? ul}
            {off > 0 && <span className="block text-copper-dark">{Math.round(off * 100)}% trade price</span>}
          </p>
        </div>
        <div ref={mainRow} className="mt-4 flex gap-2">
          <Stepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(999, n)))} />
          <button
            onClick={() => add(line, qty)}
            className="flex h-12 flex-1 items-center justify-center rounded-[var(--radius-ctl)] bg-ink font-semibold text-white transition-colors hover:bg-roast"
          >
            Add to order
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden ${
          showBar ? "translate-y-0 transition-transform duration-[240ms] ease-[var(--ease-out)]" : "pointer-events-none translate-y-full transition-transform duration-[160ms]"
        }`}
        aria-hidden={!showBar}
        data-buybar
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{p.name}</p>
            <p className="text-[14px] text-muted">
              {qty} × {variantsFor(p).find((v) => v.id === variant)?.label} · {gbp(unit * qty)}
            </p>
          </div>
          <button tabIndex={showBar ? 0 : -1} onClick={() => add(line, qty)} className="h-12 shrink-0 rounded-[var(--radius-ctl)] bg-ink px-5 font-semibold text-white">
            Add to order
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Shop ---------------- */

const SUB_ORDER: Sub[] = ["espresso", "single-origin", "machines", "grinders", "spice"];
const CAT_SUBS: Record<string, Sub[]> = { coffee: ["espresso", "single-origin"], machines: ["machines", "grinders"], spices: ["spice"] };
const SORTS = {
  featured: (a: Product, b: Product) => Number(!!b.tag) - Number(!!a.tag),
  "price-asc": (a: Product, b: Product) => (a.price ?? 1e9) - (b.price ?? 1e9),
  "price-desc": (a: Product, b: Product) => (b.price ?? 0) - (a.price ?? 0),
  name: (a: Product, b: Product) => a.name.localeCompare(b.name),
  sku: (a: Product, b: Product) => a.sku.localeCompare(b.sku),
};

function Check({ label, count, checked, onChange }: { label: string; count?: number; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-[15px]">
      <span className="flex items-center gap-2.5">
        <input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-ink" />
        {label}
      </span>
      {count !== undefined && <span className="text-[13px] tabular-nums text-muted">{count}</span>}
    </label>
  );
}

export function ShopGrid({ initialCat, initialSub, initialQ = "" }: { initialCat?: string; initialSub?: string; initialQ?: string }) {
  const [subs, setSubs] = useState<Sub[]>(
    initialSub && SUB_ORDER.includes(initialSub as Sub) ? [initialSub as Sub] : initialCat && CAT_SUBS[initialCat] ? CAT_SUBS[initialCat] : [],
  );
  const [roasts, setRoasts] = useState<Roast[]>([]);
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<keyof typeof SORTS>("featured");
  const [q, setQ] = useState(initialQ);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const needle = q.trim().toLowerCase();
  const list = products
    .filter(
      (p) =>
        (!subs.length || subs.includes(p.sub)) &&
        (!roasts.length || (p.roast && roasts.includes(p.roast))) &&
        (!inStock || p.stock === "in") &&
        [p.name, p.sku, p.origin, p.blurb, ...(p.notes ?? []), ...(p.blend ?? [])].join(" ").toLowerCase().includes(needle),
    )
    .sort(SORTS[sort]);
  const active = subs.length + roasts.length + (inStock ? 1 : 0);
  const clear = () => (setSubs([]), setRoasts([]), setInStock(false), setQ(""));

  const filters = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-1 text-[14px] font-semibold">Category</h3>
        {SUB_ORDER.map((s) => (
          <Check key={s} label={SUBS[s].name} count={products.filter((p) => p.sub === s).length} checked={subs.includes(s)} onChange={() => setSubs((x) => toggle(x, s))} />
        ))}
      </div>
      <div>
        <h3 className="mb-1 text-[14px] font-semibold">Roast</h3>
        {(["Light", "Medium", "Dark"] as Roast[]).map((r) => (
          <Check key={r} label={r} count={products.filter((p) => p.roast === r).length} checked={roasts.includes(r)} onChange={() => setRoasts((x) => toggle(x, r))} />
        ))}
      </div>
      <div>
        <h3 className="mb-1 text-[14px] font-semibold">Availability</h3>
        <Check label="In stock only" checked={inStock} onChange={() => setInStock((v) => !v)} />
      </div>
      {active > 0 && (
        <button onClick={clear} className="text-[14px] font-medium underline underline-offset-2">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-24">{filters}</div>
      </aside>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
          <input
            id="search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, SKU or origin"
            aria-label="Search products"
            className="h-11 min-w-0 flex-1 scroll-mt-40 rounded-[var(--radius-ctl)] border border-line bg-paper px-3.5 outline-none focus:border-ink sm:max-w-sm"
          />
          <button onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen} className="h-11 rounded-[var(--radius-ctl)] border border-line bg-paper px-4 text-[15px] font-medium lg:hidden">
            Filters{active ? ` (${active})` : ""}
          </button>
          <div className="ml-auto flex items-center gap-2">
            <p className="hidden text-[14px] text-muted sm:block" aria-live="polite">
              {list.length} {list.length === 1 ? "product" : "products"}
            </p>
            <Select
              ariaLabel="Sort products"
              className="w-48"
              value={sort}
              onChange={(v) => setSort(v as keyof typeof SORTS)}
              options={[
                { value: "featured", label: "Sort: Featured" },
                { value: "name", label: "Name, A to Z" },
                { value: "sku", label: "SKU" },
                { value: "price-asc", label: "Price, low to high" },
                { value: "price-desc", label: "Price, high to low" },
              ]}
            />
            <div className="hidden overflow-hidden rounded-[var(--radius-ctl)] border border-line sm:flex" role="group" aria-label="View">
              {(["grid", "list"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} aria-pressed={view === v} className={`h-11 px-3.5 text-[14px] font-medium ${view === v ? "bg-ink text-white" : "bg-paper hover:bg-surface"}`}>
                  {v === "grid" ? "Grid" : "List"}
                </button>
              ))}
            </div>
          </div>
        </div>
        {filtersOpen && <div className="border-b border-line py-5 lg:hidden">{filters}</div>}
        <p className="mt-4 text-[14px] text-muted sm:hidden">
          {list.length} {list.length === 1 ? "product" : "products"}
        </p>

        {list.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-xl font-semibold">No products match these filters</p>
            <button onClick={clear} className="mt-5 h-11 rounded-[var(--radius-ctl)] bg-ink px-5 font-semibold text-white">
              Clear filters
            </button>
          </div>
        ) : view === "list" ? (
          <div className="mt-2">
            {list.map((p) => (
              <ProductCard key={p.slug} p={p} layout="row" />
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 xl:grid-cols-3">
            {list.map((p) => (
              <GalleryCard key={p.slug} p={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- Forms ---------------- */

export function Newsletter() {
  const [done, setDone] = useState(false);
  if (done) return <p className="text-lg text-cream">Subscribed. The next trade price list arrives on the 1st.</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="flex w-full max-w-md gap-1 rounded-[calc(var(--radius-ctl)+0.25rem)] bg-cream/10 p-1 focus-within:bg-cream/15"
    >
      <label htmlFor="nl-email" className="sr-only">
        Email address
      </label>
      <input id="nl-email" type="email" required placeholder="you@yourcafe.co.uk" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-cream outline-none placeholder:text-cream/50" />
      <button className="btn bg-cream px-5 text-ink transition hover:bg-white">Subscribe</button>
    </form>
  );
}

const INTERESTS = ["Coffee beans", "Machines and servicing", "Turkish spice", "Private-label packaging", "Everything for a new site"];

export function TradeForm() {
  const [sent, setSent] = useState<string | null>(null);
  const [interest, setInterest] = useState(INTERESTS[0]);
  const field = "h-12 w-full rounded-[var(--radius-ctl)] border border-line bg-paper px-3.5 text-ink outline-none focus:border-ink";
  if (sent)
    return (
      <div className="rounded-[var(--radius-media)] border border-line bg-paper p-8 text-ink">
        <p className="text-2xl font-semibold">Application received</p>
        <p className="mt-3">
          Thank you, {sent}. Our trade desk will be in touch within one working day, with a cupping sample pack for new accounts.
        </p>
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // ponytail: no CRM yet; enquiries are acknowledged client-side. Post to the trade desk inbox/CRM when going live.
        setSent(String(new FormData(e.currentTarget).get("business")));
      }}
      className="grid gap-3 sm:grid-cols-2"
    >
      <label>
        <span className="mb-1.5 block text-[15px]">Your name</span>
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-[15px]">Business</span>
        <input name="business" required autoComplete="organization" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-[15px]">Email</span>
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-[15px]">Phone</span>
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <div className="sm:col-span-2">
        <span id="interest-label" className="mb-1.5 block text-[15px]">
          Interested in
        </span>
        <Select labelledBy="interest-label" size="lg" name="interest" value={interest} onChange={setInterest} options={INTERESTS} />
      </div>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-[15px]">Sites, volumes and machines (optional)</span>
        <textarea name="message" rows={4} className="w-full rounded-[var(--radius-ctl)] border border-line bg-paper px-3.5 py-3 text-ink outline-none focus:border-ink" />
      </label>
      <button className="h-12 rounded-[var(--radius-ctl)] bg-ink font-semibold text-white transition hover:bg-roast sm:col-span-2">Apply for a trade account</button>
    </form>
  );
}

/* ---------------- Collection carousel (gallery rows) ---------------- */

/** Round quick-add on the product image: adds the default pack without opening the cart. */
function QuickAddIcon({ p }: { p: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (p.price === undefined) return null;
  const v = defaultVariant(p);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        add({ slug: p.slug, variant: v, grind: p.category === "coffee" ? "Whole bean" : undefined }, 1, false);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1400);
      }}
      aria-label={added ? `${p.name} added` : `Quick add ${p.name}, ${variantsFor(p).find((x) => x.id === v)!.label}`}
      className={`absolute bottom-3 right-3 grid size-9 place-items-center rounded-full transition-colors ${added ? "bg-ink text-white" : "bg-paper/90 text-ink hover:bg-ink hover:text-white"}`}
    >
      {added ? (
        <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
          <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2M12 11.5v5M9.5 14h5" strokeLinecap="round" />
        </svg>
      )}
    </button>
  );
}

export function GalleryCard({ p }: { p: Product }) {
  return (
    <article className="group">
      <Link href={`/shop/${p.slug}`} className="relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] bg-surface">
        <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 22vw, (min-width:640px) 31vw, 46vw" className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.04]" />
        {p.tag && <span className="absolute left-2.5 top-2.5 rounded-[var(--radius-tag)] bg-ink px-2 py-0.5 text-[12px] font-semibold text-white">{p.tag}</span>}
        <QuickAddIcon p={p} />
      </Link>
      <Link href={`/shop/${p.slug}`} className="mt-3 block text-[15px] font-medium leading-snug hover:underline">
        {p.name}
      </Link>
      <p className="mt-1 text-[14px] tabular-nums text-muted">
        {p.price === undefined ? "Price on request" : <>{p.category === "machines" ? "From " : ""}<span className="font-medium text-ink">{gbp(p.price)}</span> / {unitLabel(p)}</>}
      </p>
    </article>
  );
}

/** Centred title between ‹ › arrows, "View all" beneath, and a snap-scrolling row of cards that peeks past the edge. */
export function CollectionRow({ title, href, items }: { title: string; href: string; items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, fits: false });
  const update = () => {
    const el = track.current;
    if (el)
      setEdge({
        start: el.scrollLeft < 8,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8,
        // all cards visible: centre them and hide the arrows
        fits: el.scrollWidth <= el.clientWidth + 1,
      });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "grid size-9 place-items-center rounded-full text-ink transition hover:bg-surface disabled:opacity-25 disabled:hover:bg-transparent";

  return (
    <div>
      <div className="flex items-center justify-center gap-3">
        <button onClick={() => go(-1)} disabled={edge.start} className={`${arrow} ${edge.fits ? "invisible" : ""}`} aria-label={`Previous ${title}`}>
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12.5 5l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <h2 className="text-center text-[clamp(1.5rem,2.2vw,2rem)] font-semibold tracking-tight">{title}</h2>
        <button onClick={() => go(1)} disabled={edge.end} className={`${arrow} ${edge.fits ? "invisible" : ""}`} aria-label={`Next ${title}`}>
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M7.5 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      <p className="mt-1 text-center">
        <Link href={href} className="text-[15px] text-muted underline decoration-copper decoration-2 underline-offset-[6px] transition-colors hover:text-ink">
          View all
        </Link>
      </p>
      <div
        ref={track}
        onScroll={update}
        data-stagger
        className={`-mx-5 mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto ${edge.fits ? "justify-center" : ""} scroll-px-5 px-5 pb-2 [scrollbar-width:none] sm:gap-4 md:-mx-10 md:scroll-px-10 md:px-10 lg:-mx-16 lg:scroll-px-16 lg:px-16 [&::-webkit-scrollbar]:hidden`}
      >
        {items.map((s) => (
          <div key={s} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[22.5%]">
            <GalleryCard p={getProduct(s)!} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Select ---------------- */

type Opt = { value: string; label: string };

/**
 * Styled single-select dropdown (ARIA combobox + listbox) that replaces the native <select>.
 * Keyboard: ↑/↓ to move, Home/End, Enter/Space to choose, Esc to close, type a letter to jump.
 * `name` renders a hidden input so it still submits with a <form>.
 */
export function Select({
  value,
  onChange,
  options,
  name,
  ariaLabel,
  labelledBy,
  className = "",
  size = "md",
}: {
  value: string;
  onChange: (v: string) => void;
  options: (string | Opt)[];
  name?: string;
  ariaLabel?: string;
  labelledBy?: string;
  className?: string;
  size?: "md" | "lg";
}) {
  const opts: Opt[] = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const current = Math.max(0, opts.findIndex((o) => o.value === value));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(current);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const choose = (i: number) => {
    onChange(opts[i].value);
    setOpen(false);
  };
  const openAt = (i: number) => {
    setActive(i);
    setOpen(true);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const last = opts.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openAt(current);
      }
      return;
    }
    const move: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => Math.min(last, a + 1)),
      ArrowUp: () => setActive((a) => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => setOpen(false),
    };
    if (move[e.key]) {
      e.preventDefault();
      move[e.key]();
    }
    else if (e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const n = opts.findIndex((o, i) => i > active && o.label.toLowerCase().startsWith(k));
      const m = n >= 0 ? n : opts.findIndex((o) => o.label.toLowerCase().startsWith(k));
      if (m >= 0) setActive(m);
    }
  };

  return (
    <div ref={root} className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={opts[current]?.value ?? ""} />}
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        onClick={() => (open ? setOpen(false) : openAt(current))}
        onKeyDown={onKey}
        className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-ctl)] border bg-paper pl-3.5 pr-3 text-left text-[15px] transition-colors ${
          size === "lg" ? "h-12" : "h-11"
        } ${open ? "border-ink" : "border-line hover:border-ink/40"}`}
      >
        <span className="truncate">{opts[current]?.label}</span>
        <svg viewBox="0 0 20 20" className={`size-4 shrink-0 text-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M5 7.5l5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        tabIndex={-1}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        className={`absolute left-0 top-full z-30 mt-1 max-h-72 min-w-full origin-top overflow-auto rounded-[var(--radius-ctl)] border border-line bg-paper p-1 shadow-[0_12px_32px_rgb(26_21_18/0.14)] transition-[opacity,transform,visibility] ${
          open ? "visible scale-100 opacity-100 duration-150 ease-[var(--ease-out)]" : "invisible scale-[0.97] opacity-0 duration-100"
        }`}
      >
        {opts.map((o, i) => (
          <li
            key={o.value}
            id={`${id}-${i}`}
            role="option"
            aria-selected={i === current}
            onPointerEnter={() => setActive(i)}
            onClick={() => choose(i)}
            className={`flex cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-[4px] px-3 py-2 text-[15px] ${i === active ? "bg-surface" : ""} ${
              i === current ? "font-semibold" : ""
            }`}
          >
            {o.label}
            {i === current && (
              <svg viewBox="0 0 20 20" className="size-4 text-copper-dark" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Mobile menu ---------------- */

const MENU: [string, string, string][] = [
  ["Coffee", "/shop?cat=coffee", "Espresso blends and single origins"],
  ["Machines", "/shop?cat=machines", "Espresso machines and grinders"],
  ["Spice", "/shop?cat=spices", "Anatolian and Ottoman blends"],
  ["Trade accounts", "/#trade", "Price breaks and 30-day terms"],
  ["About", "/#story", "On Anatolia Wharf since 1998"],
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(72);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Start the sheet exactly at the header's bottom edge (the announcement bar may still be visible).
    if (open) setTop(btn.current?.closest("header")?.getBoundingClientRect().bottom ?? 72);
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const close = () => setOpen(false);

  return (
    <div className="lg:hidden">
      <button
        ref={btn}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="grid size-10 place-items-center rounded-[var(--radius-ctl)] text-cream hover:bg-cream/10"
      >
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <path d={open ? "M6 6l12 12" : "M4 8h16"} />
          <path d={open ? "M18 6L6 18" : "M4 16h16"} />
        </svg>
      </button>

      {/* Sheet drops from under the header: enter 240ms ease-out, exit 160ms. */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        style={{ top }}
        className={`fixed inset-x-0 bottom-0 z-30 bg-espresso text-cream ${
          open ? "visible opacity-100 transition-[opacity,visibility] duration-[240ms]" : "invisible opacity-0 transition-[opacity,visibility] duration-[160ms]"
        }`}
      >
        <nav
          className={`beans flex h-full flex-col overflow-y-auto px-5 pb-8 pt-4 md:px-10 ${
            open ? "translate-y-0 transition-transform duration-[240ms] ease-[var(--ease-out)]" : "-translate-y-2 transition-transform duration-[160ms]"
          }`}
          aria-label="Mobile"
        >
          <ul>
            {MENU.map(([t, h, d], i) => (
              <li key={t} style={{ transitionDelay: open ? `${40 + i * 40}ms` : "0ms" }} className={`transition-[opacity,transform] duration-200 ${open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"}`}>
                <Link href={h} onClick={close} tabIndex={open ? 0 : -1} className="block rounded-[var(--radius-ctl)] px-2 py-3 hover:bg-cream/5">
                  <span className="display block text-4xl">{t}</span>
                  <span className="mt-0.5 block text-[15px] text-cream/70">{d}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-3 pt-8">
            <Link href="/#quote" onClick={close} tabIndex={open ? 0 : -1} className="btn flex h-14 items-center justify-center bg-copper text-ink">
              Request a quote
            </Link>
            <Link href="/shop" onClick={close} tabIndex={open ? 0 : -1} className="btn flex h-14 items-center justify-center bg-cream/10 text-cream">
              Shop all products
            </Link>
            <p className="pt-3 text-center text-[15px] text-cream/70">
              Trade desk <a href="tel:+442079460820" tabIndex={open ? 0 : -1} className="text-cream underline underline-offset-2">+44 20 7946 0820</a>
            </p>
          </div>
        </nav>
      </div>
    </div>
  );
}

/* ---------------- Scroll reveal ---------------- */

/** Marks [data-reveal]/[data-stagger] elements as shown the first time they enter the viewport. */
export function RevealObserver() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.setAttribute("data-shown", "");
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    const scan = () => document.querySelectorAll("[data-reveal]:not([data-shown]), [data-stagger]:not([data-shown])").forEach((el) => io.observe(el));
    scan();
    // Streamed or client-rendered sections arrive after this effect; pick them up too.
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => (io.disconnect(), mo.disconnect());
  }, [path]);
  return null;
}
