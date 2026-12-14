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
  money,
  priceFor,
  defaultVariant,
  FREE_DELIVERY,
  type Product,
  type Roast,
  type Sub,
} from "@/lib/products";
import { ProductCard } from "./ui";
import { btn } from "./ds";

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
    <button onClick={() => setOpen(true)} className="flex cursor-pointer items-center gap-3.5 text-[16px] text-ink transition-colors hover:text-copper-dark" aria-label={`Open cart, ${count} items`}>
      {/* bag icon with the count as a small round badge on its corner; hidden while the cart is empty */}
      <span className="relative">
        <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" />
          <path d="M9 8V6a3 3 0 0 1 6 0v2" />
        </svg>
        {count > 0 && (
          <span
            key={count}
            className="bump absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-copper px-1 text-[11px] font-semibold leading-none text-ink tabular-nums ring-2 ring-page"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </span>
      <span className="max-sm:sr-only">Cart</span>
    </button>
  );
}

export function DeliveryProgress({ subtotal }: { subtotal: number }) {
  const left = FREE_DELIVERY - subtotal;
  return (
    <div>
      <p className="text-[16px]">
        {left > 0 ? (
          <>
            Add <strong className="tabular-nums">{money(left)}</strong> for free next-working-day delivery.
          </>
        ) : (
          <>Free next-working-day delivery on this order.</>
        )}
      </p>
      <div className="mt-2.5 h-1 overflow-hidden bg-line">
        <div className="h-full origin-left bg-copper transition-transform duration-500 ease-[var(--ease-out)]" style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_DELIVERY)})` }} />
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
                <span className="font-semibold tabular-nums">{money(lineUnit(l) * l.qty)}</span>
              </div>
              <p className="text-[16px] text-muted">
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
                <p className="text-[16px] text-muted">Qty {l.qty}</p>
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
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col overflow-hidden bg-paper transition-transform ${open ? "translate-x-0 duration-[400ms] ease-[var(--ease-drawer)]" : "translate-x-full duration-[250ms] ease-[var(--ease-out)]"}`}
      >
        <div className="flex items-center justify-between px-6 py-5">
          <h2 className="display text-3xl">Your order</h2>
          <button onClick={() => setOpen(false)} className="text-[16px] text-muted hover:text-ink" aria-label="Close cart">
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
                <span className="tabular-nums">{money(subtotal)}</span>
              </div>
              <p className="mt-1 text-[16px] text-muted">Excludes VAT. Delivery calculated at checkout.</p>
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
          Added
          <svg viewBox="0 0 20 20" className="ml-1.5 size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 10.5l4 4 8-9" strokeLinecap="square" />
          </svg>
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
          <div className="grid grid-cols-3 divide-x divide-line border border-line">
            {variantsFor(p).map((v) => (
              <label
                key={v.id}
                className="flex cursor-pointer flex-col items-center justify-center bg-paper px-2 py-3 text-center transition-colors hover:bg-surface has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-copper"
              >
                <input type="radio" name="variant" value={v.id} checked={variant === v.id} onChange={() => setVariant(v.id)} className="sr-only" />
                <span className="whitespace-nowrap font-semibold">{v.label}</span>
                <span className="whitespace-nowrap text-[13px] tabular-nums opacity-75">{money(priceFor(p, v.id))}</span>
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
                className="cursor-pointer border border-line bg-paper px-3.5 py-2 text-[14px] transition-colors hover:border-ink/40 has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-copper"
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
              <span className="block h-1.5 overflow-hidden bg-line">
                <span
                  className={`block h-full origin-left bg-copper transition-transform duration-500 ease-[var(--ease-out)] ${i <= tierIdx ? "scale-x-100" : "scale-x-0"}`}
                  style={{ transitionDelay: i <= tierIdx ? `${i * 90}ms` : "0ms" }}
                />
              </span>
              <span className="mt-2 block text-[13px]">{t.label}</span>
              <span className="block font-semibold tabular-nums">
                {money(Math.round(p.price! * (1 - t.off) * 100) / 100)}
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
            <p key={unit * qty} className="tick text-[2rem] font-semibold leading-tight tabular-nums">{money(unit * qty)}</p>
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
              {qty} × {variantsFor(p).find((v) => v.id === variant)?.label} · {money(unit * qty)}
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
    <label className="flex cursor-pointer items-center justify-between gap-3 py-1.5 text-[16px]">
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
            className="h-11 min-w-0 basis-full scroll-mt-40 rounded-[var(--radius-ctl)] border border-line bg-paper px-3.5 outline-none focus:border-ink sm:max-w-sm sm:flex-1 sm:basis-auto"
          />
          <button onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen} className="h-11 rounded-[var(--radius-ctl)] border border-line bg-paper px-4 text-[16px] font-medium lg:hidden">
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
            {/* view toggle: icon segments on a soft track; outer radius 10 = inner 6 + 4 padding */}
            <div className="hidden h-11 items-center gap-1 rounded-[10px] bg-surface p-1 sm:flex" role="group" aria-label="View">
              {(["grid", "list"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  aria-pressed={view === v}
                  aria-label={v === "grid" ? "Grid view" : "List view"}
                  title={v === "grid" ? "Grid view" : "List view"}
                  className={`grid size-9 cursor-pointer place-items-center rounded-[6px] transition-colors duration-200 ${
                    view === v ? "bg-paper text-ink shadow-[0_1px_2px_rgb(26_21_18/0.08)]" : "text-muted hover:text-ink"
                  }`}
                >
                  <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {v === "grid" ? (
                      <>
                        <rect x="3" y="3" width="5.5" height="5.5" rx="1.2" />
                        <rect x="11.5" y="3" width="5.5" height="5.5" rx="1.2" />
                        <rect x="3" y="11.5" width="5.5" height="5.5" rx="1.2" />
                        <rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.2" />
                      </>
                    ) : (
                      <>
                        <path d="M7.5 5h9.5M7.5 10h9.5M7.5 15h9.5" />
                        <circle cx="3.75" cy="5" r=".9" fill="currentColor" stroke="none" />
                        <circle cx="3.75" cy="10" r=".9" fill="currentColor" stroke="none" />
                        <circle cx="3.75" cy="15" r=".9" fill="currentColor" stroke="none" />
                      </>
                    )}
                  </svg>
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
  if (done) return <p className="text-lg text-ink">Subscribed. The next trade price list arrives on the 1st.</p>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
      className="flex w-full max-w-md gap-1 rounded-full bg-paper p-1 ring-1 ring-inset ring-line focus-within:ring-ink/40"
    >
      <label htmlFor="nl-email" className="sr-only">
        Email address
      </label>
      <input id="nl-email" type="email" required placeholder="you@yourcafe.co.uk" className="min-w-0 flex-1 bg-transparent px-3 py-3 text-ink outline-none placeholder:text-muted" />
      <button className="btn bg-ink px-5 text-cream transition-colors hover:bg-roast">Subscribe</button>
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
        <span className="mb-1.5 block text-[16px]">Your name</span>
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-[16px]">Business</span>
        <input name="business" required autoComplete="organization" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-[16px]">Email</span>
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label>
        <span className="mb-1.5 block text-[16px]">Phone</span>
        <input name="phone" type="tel" autoComplete="tel" className={field} />
      </label>
      <div className="sm:col-span-2">
        <span id="interest-label" className="mb-1.5 block text-[16px]">
          Interested in
        </span>
        <Select labelledBy="interest-label" size="lg" name="interest" value={interest} onChange={setInterest} options={INTERESTS} />
      </div>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-[16px]">Sites, volumes and machines (optional)</span>
        <textarea name="message" rows={4} className="w-full rounded-[var(--radius-ctl)] border border-line bg-paper px-3.5 py-3 text-ink outline-none focus:border-ink" />
      </label>
      <button className="h-12 rounded-[var(--radius-ctl)] bg-ink font-semibold text-white transition hover:bg-roast sm:col-span-2">Apply for a trade account</button>
    </form>
  );
}

/* ---------------- Collection carousel (gallery rows) ---------------- */

/** Round quick-add on the product image: adds the default pack without opening the cart. */
function CardAdd({ p }: { p: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pill = "btn flex h-10 w-full items-center justify-center gap-2 text-[15px] transition-colors sm:h-11 sm:text-[16px]"; // full-width variant of btn()
  if (p.price === undefined)
    return (
      <Link href={`/shop/${p.slug}#quote`} className={`${pill} ring-1 ring-inset ring-ink/25 hover:ring-ink`}>
        Request a quote
      </Link>
    );
  const v = defaultVariant(p);
  return (
    <button
      onClick={() => {
        add({ slug: p.slug, variant: v, grind: p.category === "coffee" ? "Whole bean" : undefined }, 1, false);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1400);
      }}
      aria-label={added ? `${p.name} added` : `Add ${p.name}, ${variantsFor(p).find((x) => x.id === v)!.label}, to order`}
      className={`${pill} ${added ? "bg-ink text-white" : "text-ink ring-1 ring-inset ring-ink/20 hover:bg-ink hover:text-cream hover:ring-ink"}`}
    >
      {/* both labels stay mounted and crossfade with a touch of blur, so the swap reads as one change */}
      <span className="grid place-items-center [&>*]:col-start-1 [&>*]:row-start-1">
        <span className={`transition-[opacity,filter] duration-200 ease-out ${added ? "opacity-0 blur-[2px]" : "opacity-100"}`}>Add to order</span>
        <span className={`inline-flex items-center gap-2 transition-[opacity,filter] duration-200 ease-out ${added ? "opacity-100" : "opacity-0 blur-[2px]"}`} aria-hidden={!added}>
          Added
          <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </button>
  );
}

const STRENGTH: Record<Roast, number> = { Light: 1, Medium: 2, Dark: 3 };

/** Roast strength as three beans, filled to the roast level. */
function Strength({ roast }: { roast: Roast }) {
  return (
    <p className="flex items-center gap-2 text-[13px] text-muted">
      Strength
      <span className="flex gap-0.5" role="img" aria-label={`${roast} roast`}>
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 16 16" className={`size-3.5 ${i < STRENGTH[roast] ? "text-copper-dark" : "text-line"}`} fill="currentColor" aria-hidden>
            <ellipse cx="8" cy="8" rx="5" ry="6.5" transform="rotate(30 8 8)" />
            <path d="M5.2 3.6c2.4 2.2 1.4 6.4 5.6 8.8" stroke="white" strokeWidth="1.1" fill="none" />
          </svg>
        ))}
      </span>
    </p>
  );
}

export function GalleryCard({ p }: { p: Product }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden bg-paper">
      <Link href={`/shop/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-surface">
        <Image src={p.image} alt={p.imageAlt} fill sizes="(min-width:1024px) 24vw, (min-width:640px) 33vw, 72vw" className="object-cover" />
        {p.tag && <span className="absolute left-3 top-3 rounded-[var(--radius-tag)] bg-paper px-2.5 py-1 text-[13px] font-semibold text-ink">{p.tag}</span>}
      </Link>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4 lg:p-5">
        {p.roast ? <Strength roast={p.roast} /> : <p className="text-[13px] text-muted">{p.origin}</p>}
        <Link href={`/shop/${p.slug}`} className="mt-2 block text-[16px] font-semibold leading-snug hover:underline sm:text-[18px]">
          {p.name}
        </Link>
        <p className="mt-1.5 line-clamp-3 hidden text-[14px] leading-relaxed text-muted sm:block">{p.blurb}</p>
        <p className="mt-3 text-[14px] tabular-nums text-muted">
          {p.price === undefined ? (
            "Price on request"
          ) : (
            <>
              {p.category === "machines" ? "From " : ""}
              <span className="text-[16px] font-semibold text-ink">{money(p.price)}</span> / {unitLabel(p)}
            </>
          )}
        </p>
        <div className="mt-auto pt-4">
          <CardAdd p={p} />
        </div>
      </div>
    </article>
  );
}

/** Product carousel: heading and line left, pill link right; cards snap-scroll; progress bar, counter and arrows beneath. */
export function CollectionRow({ title, sub, href, cta, items }: { title: string; sub: string; href: string; cta: string; items: string[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [st, setSt] = useState({ start: true, end: false, fits: false, progress: 0, first: 1, shown: 1 });
  const update = () => {
    const el = track.current;
    if (!el) return;
    const card = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? 1;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const max = el.scrollWidth - el.clientWidth;
    const shown = Math.max(1, Math.round((el.clientWidth - 1) / (card + gap)));
    setSt({
      start: el.scrollLeft < 8,
      end: el.scrollLeft >= max - 8,
      fits: max <= 1,
      // fraction of the row seen so far, never empty at rest
      progress: Math.min(1, (el.scrollLeft + el.clientWidth) / el.scrollWidth),
      first: Math.min(items.length, Math.round(el.scrollLeft / (card + gap)) + 1),
      shown,
    });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const go = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });
  const arrow = "grid size-11 place-items-center rounded-full border border-line bg-paper text-ink transition-colors hover:border-ink disabled:opacity-30 disabled:hover:border-line";

  const controls = !st.fits && (
    <div className="mt-6 flex items-center gap-5">
      <div className="h-1 flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
        <div className="h-full origin-left rounded-full bg-ink transition-transform duration-300 ease-[var(--ease-out)]" style={{ transform: `scaleX(${st.progress})` }} />
      </div>
      <p className="text-[14px] tabular-nums text-muted" aria-live="polite">
        {st.shown > 1 ? `${st.first}–${Math.min(items.length, st.first + st.shown - 1)}` : st.first} / {items.length}
      </p>
      <div className="hidden gap-2 sm:flex">
        <button onClick={() => go(-1)} disabled={st.start} className={arrow} aria-label={`Previous ${title}`}>
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M12.5 5l-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button onClick={() => go(1)} disabled={st.end} className={arrow} aria-label={`Next ${title}`}>
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M7.5 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  );

  // Desktop: heading, intro and "shop all" in a left column; the row runs to the page edge on the right.
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
      <div className="lg:pt-2">
        <h2 className="display text-h2">{title}</h2>
        <p className="mt-4 max-w-[46ch] text-body text-muted">{sub}</p>
        <Link href={href} className={btn("primary", "md", "mt-6 hidden sm:inline-flex")}>
          {cta} <span aria-hidden>→</span>
        </Link>
      </div>
      <div className="min-w-0">
        <div
          ref={track}
          onScroll={update}
          data-stagger="fade"
          className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-px-5 px-5 pb-2 [scrollbar-width:none] md:-mx-10 md:scroll-px-10 md:px-10 lg:mt-0 lg:-mr-[40px] lg:ml-0 lg:scroll-pl-0 lg:pl-0 lg:pr-[40px] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((s) => (
            <div key={s} className="w-[74%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)]">
              <GalleryCard p={getProduct(s)!} />
            </div>
          ))}
        </div>
        {controls}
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
        className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-ctl)] border bg-paper pl-3.5 pr-3 text-left text-[16px] transition-colors ${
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
            className={`flex cursor-pointer items-center justify-between gap-4 whitespace-nowrap px-3 py-2 text-[16px] ${i === active ? "bg-surface" : ""} ${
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
        className="grid size-10 place-items-center rounded-[var(--radius-ctl)] text-ink hover:bg-surface"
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
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-page text-ink ${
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
                <Link href={h} onClick={close} tabIndex={open ? 0 : -1} className="block rounded-[var(--radius-ctl)] px-2 py-3 hover:bg-surface">
                  <span className="display block text-4xl">{t}</span>
                  <span className="mt-0.5 block text-[16px] text-muted">{d}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto space-y-3 pt-8">
            <Link href="/#quote" onClick={close} tabIndex={open ? 0 : -1} className="btn flex h-14 items-center justify-center bg-copper text-ink">
              Request a quote
            </Link>
            <Link href="/shop" onClick={close} tabIndex={open ? 0 : -1} className="btn flex h-14 items-center justify-center bg-ink text-cream">
              Shop all products
            </Link>
            <p className="pt-3 text-center text-[16px] text-muted">
              Trade desk <a href="tel:+442079460820" tabIndex={open ? 0 : -1} className="text-ink underline underline-offset-2">+44 20 7946 0820</a>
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

/* ---------------- Origin explorer ---------------- */

/** Pick a coffee by name; the card below shows where it comes from and how it tastes. */
export function OriginExplorer({ slugs }: { slugs: string[] }) {
  const list = slugs.map((s) => getProduct(s)!);
  const [i, setI] = useState(0);
  const p = list[i];
  const facts: [string, string][] = [
    ["Origin", p.origin],
    ["Process", p.process ?? "—"],
    ["Roast", p.roast ?? "—"],
    ["Tasting notes", p.notes?.join(" · ") ?? "—"],
  ];

  // Sliding indicator: one pill that moves to the active tab (transform + width, measured from the tab itself)
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useEffect(() => {
    const place = () => {
      const t = tabs.current[i];
      if (t) setPill({ x: t.offsetLeft, w: t.offsetWidth });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [i]);

  return (
    <div>
      <div role="tablist" aria-label="Coffees" className="relative -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-auto sm:w-fit sm:flex-wrap sm:justify-center sm:px-0 [&::-webkit-scrollbar]:hidden">
        {pill && (
          <span
            aria-hidden
            className="absolute left-0 top-0 h-10 rounded-full bg-ink transition-[transform,width] duration-300 ease-[var(--ease-in-out)]"
            style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
          />
        )}
        {list.map((c, n) => (
          <button
            key={c.slug}
            ref={(el) => {
              tabs.current[n] = el;
            }}
            role="tab"
            aria-selected={n === i}
            onClick={() => setI(n)}
            className={`relative h-10 shrink-0 cursor-pointer rounded-full px-4 text-[16px] transition-colors duration-200 ${
              n === i ? "font-semibold text-cream" : `text-ink ring-1 ring-inset ring-line hover:ring-ink/40 ${pill ? "" : ""}`
            } ${n === i && !pill ? "bg-ink" : ""}`}
          >
            {c.name.replace(/^(Maverick|Single Origin) /, "")}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="mt-8 grid overflow-hidden border border-line bg-paper lg:grid-cols-2">
        {/* every photo stays mounted; switching crossfades instead of reloading */}
        <div className="relative aspect-[4/3] bg-surface lg:aspect-auto lg:min-h-[420px]">
          {list.map((c, n) => (
            <Image
              key={c.slug}
              src={c.image}
              alt={n === i ? c.imageAlt : ""}
              fill
              sizes="(min-width:1024px) 50vw, 100vw"
              className={`object-cover transition-[opacity,scale] duration-[450ms] ease-[var(--ease-out)] ${n === i ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"}`}
            />
          ))}
        </div>
        <div key={p.slug} className="origin-swap flex flex-col p-6 lg:p-10">
          <h3 className="text-[clamp(1.5rem,2.2vw,2rem)] font-semibold tracking-tight">{p.name}</h3>
          <p className="mt-3 max-w-[52ch] leading-relaxed text-muted">{p.blurb}</p>
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[13px] text-muted">{k}</dt>
                <dd className="mt-0.5 font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 lg:mt-auto lg:pt-8">
            <Link href={`/shop/${p.slug}`} className="btn inline-flex h-12 items-center gap-2 bg-ink px-7 text-cream transition-colors hover:bg-roast">
              Explore {p.name.replace(/^Maverick /, "")} <span aria-hidden>→</span>
            </Link>
            {p.price !== undefined && (
              <p className="text-muted">
                From <span className="font-semibold text-ink tabular-nums">{money(p.price)}</span> / {unitLabel(p)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Header over the hero ---------------- */

/** On the home page, marks <html data-top> while the page sits at the top, so the header can be fully transparent
 *  over the hero photo; it frosts as soon as the visitor scrolls. */
export function HeaderOverHero() {
  const path = usePathname();
  useEffect(() => {
    const root = document.documentElement;
    if (path !== "/") {
      delete root.dataset.top;
      return;
    }
    const set = () => (window.scrollY < 24 ? (root.dataset.top = "") : delete root.dataset.top);
    set();
    window.addEventListener("scroll", set, { passive: true });
    return () => {
      window.removeEventListener("scroll", set);
      delete root.dataset.top;
    };
  }, [path]);
  return null;
}
