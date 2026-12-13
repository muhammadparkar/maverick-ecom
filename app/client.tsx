"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  products,
  getProduct,
  variantsFor,
  GRINDS,
  CATEGORIES,
  gbp,
  priceFor,
  defaultVariant,
  FREE_DELIVERY,
  type Product,
  type Category,
  type Roast,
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
export const lineUnit = (l: Line) => {
  const p = getProduct(l.slug);
  return p ? priceFor(p, l.variant) : 0;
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
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full origin-left bg-ink transition-transform duration-300" style={{ transform: `scaleX(${Math.min(1, subtotal / FREE_DELIVERY)})` }} />
      </div>
    </div>
  );
}

export function LineItems({ compact = false }: { compact?: boolean }) {
  const { lines, setQty } = useCart();
  return (
    <ul className="space-y-2">
      {lines.map((l, i) => {
        const p = getProduct(l.slug)!;
        const v = variantsFor(p).find((x) => x.id === l.variant);
        return (
          <li key={`${l.slug}-${l.variant}-${l.grind}`} className="flex gap-4 rounded-[calc(var(--radius-ctl)+0.75rem)] bg-surface p-3">
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[var(--radius-ctl)] bg-ink">
              <Image src={p.image} alt="" fill sizes="64px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3">
                <Link href={`/shop/${p.slug}`} className="font-semibold hover:underline">
                  {p.name}
                </Link>
                <span className="tabular-nums">{gbp(lineUnit(l) * l.qty)}</span>
              </div>
              <p className="text-[15px] text-muted">
                {v?.label}
                {l.grind ? ` · ${l.grind}` : ""}
              </p>
              {!compact ? (
                <div className="mt-2 flex items-center gap-3">
                  <Stepper value={l.qty} onChange={(q) => setQty(i, q)} />
                  <button onClick={() => setQty(i, 0)} className="text-[15px] text-muted underline underline-offset-2 hover:text-ink">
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
            <div className="bg-surface px-6 py-4">
              <DeliveryProgress subtotal={subtotal} />
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <LineItems />
            </div>
            <div className="bg-surface px-6 py-5">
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

function Stepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex h-10 items-center overflow-hidden rounded-[var(--radius-ctl)] bg-paper">
      <button onClick={() => onChange(value - 1)} className="h-full w-9 text-lg hover:bg-ink/5" aria-label="Decrease quantity">
        −
      </button>
      <span className="w-8 text-center tabular-nums" aria-live="polite">
        {value}
      </span>
      <button onClick={() => onChange(value + 1)} className="h-full w-9 text-lg hover:bg-ink/5" aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}

/* ---------------- Buying ---------------- */

export function QuickAdd({ p, dark }: { p: Product; dark?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const cls = `btn grid h-11 w-full place-items-center text-[0.95rem] transition sm:h-12 sm:text-[1.05rem] ${dark ? "bg-copper text-ink hover:bg-copper-light" : "bg-ink text-cream hover:bg-roast"}`;
  if (p.price === undefined)
    return (
      <Link href="/#quote" className={cls}>
        Request a demo
      </Link>
    );
  const v = defaultVariant(p);
  const label = variantsFor(p).find((x) => x.id === v)!.label;
  // Stack both labels in one grid cell and crossfade with a light blur, so the button never changes size.
  const layer = "col-start-1 row-start-1 transition-[opacity,filter] duration-200 ease-[ease]";
  return (
    <button
      onClick={() => {
        add({ slug: p.slug, variant: v, grind: p.category === "coffee" ? "Whole bean" : undefined }, 1, false);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1400);
      }}
      className={cls}
      aria-label={`Add ${p.name}, ${label}, to order`}
    >
      <span className={`${layer} ${added ? "opacity-0 blur-[2px]" : "opacity-100"}`}>Add {p.category === "machines" ? "to order" : label}</span>
      <span className={`${layer} ${added ? "opacity-100" : "opacity-0 blur-[2px]"}`} aria-hidden={!added}>
        Added ✓
      </span>
      <span className="sr-only" aria-live="polite">
        {added ? `${p.name} added to your order` : ""}
      </span>
    </button>
  );
}

export function BuyBox({ p }: { p: Product }) {
  const { add } = useCart();
  const [variant, setVariant] = useState(defaultVariant(p));
  const [grind, setGrind] = useState<string>(GRINDS[0]);
  const [qty, setQty] = useState(1);
  const unit = priceFor(p, variant);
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
      <div className="space-y-3">
        <p className="text-lg">Priced per installation. Our trade desk will quote, arrange a demo and survey your site.</p>
        <Link href="/#quote" className="btn flex h-12 items-center justify-center bg-ink text-cream transition hover:bg-roast">
          Request a demo
        </Link>
      </div>
    );

  return (
    <div className="space-y-6">
      {p.category !== "machines" && (
      <fieldset>
        <legend className="mb-3 font-semibold">Pack size</legend>
        <div className="grid grid-cols-3 gap-2">
          {variantsFor(p).map((v) => (
            <label
              key={v.id}
              className="flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[var(--radius-ctl)] bg-surface px-2 py-2.5 text-center sm:flex-row sm:justify-between sm:gap-3 sm:px-4 sm:py-3 sm:text-left transition hover:bg-[#ddd6cb] has-[:checked]:bg-ink has-[:checked]:text-cream has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-copper"
            >
              <input type="radio" name="variant" value={v.id} checked={variant === v.id} onChange={() => setVariant(v.id)} className="sr-only" />
              <span className="whitespace-nowrap font-medium">{v.label}</span>
              <span className="whitespace-nowrap text-[14px] tabular-nums opacity-80 sm:text-[15px]">{gbp(priceFor(p, v.id))}</span>
            </label>
          ))}
        </div>
      </fieldset>
      )}

      {p.category === "coffee" && (
        <div>
          <label htmlFor="grind" className="mb-3 block font-semibold">
            Grind
          </label>
          <select id="grind" value={grind} onChange={(e) => setGrind(e.target.value)} className="h-12 w-full rounded-[var(--radius-ctl)] bg-surface px-4">
            {GRINDS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
      )}

      <div ref={mainRow} className="flex gap-2">
        <Stepper value={qty} onChange={(n) => setQty(Math.max(1, Math.min(999, n)))} />
        <button
          onClick={() => add({ slug: p.slug, variant, grind: p.category === "coffee" ? grind : undefined }, qty)}
          className="btn flex h-12 flex-1 items-center justify-center gap-3 bg-ink text-cream transition hover:bg-roast active:scale-[0.99]"
        >
          Add to order · <span className="tabular-nums">{gbp(unit * qty)}</span>
        </button>
      </div>
      <div
        className={`fixed inset-x-0 bottom-0 z-30 bg-paper px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgb(0_0_0/0.08)] lg:hidden ${
          showBar ? "translate-y-0 transition-transform duration-[240ms] ease-[var(--ease-out)]" : "pointer-events-none translate-y-full transition-transform duration-[160ms]"
        }`}
        aria-hidden={!showBar}
        data-buybar
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{p.name}</p>
            <p className="text-[14px] text-muted">
              {variantsFor(p).find((v) => v.id === variant)?.label} · {gbp(unit * qty)}
            </p>
          </div>
          <button
            tabIndex={showBar ? 0 : -1}
            onClick={() => add({ slug: p.slug, variant, grind: p.category === "coffee" ? grind : undefined }, qty)}
            className="btn h-12 shrink-0 bg-ink px-6 text-cream"
          >
            Add to order
          </button>
        </div>
      </div>
      {p.category === "machines" && (
        <p className="text-[15px] text-muted">
          Need finance or a site survey first?{" "}
          <Link href="/#quote" className="text-ink underline underline-offset-2">
            Request a demo
          </Link>
          .
        </p>
      )}
    </div>
  );
}

/* ---------------- Shop ---------------- */

const CATS: (Category | "all")[] = ["all", "coffee", "machines", "spices"];
const SORTS = {
  featured: (a: Product, b: Product) => Number(!!b.tag) - Number(!!a.tag),
  "price-asc": (a: Product, b: Product) => (a.price ?? 1e9) - (b.price ?? 1e9),
  "price-desc": (a: Product, b: Product) => (b.price ?? 0) - (a.price ?? 0),
  name: (a: Product, b: Product) => a.name.localeCompare(b.name),
};

export function ShopGrid({ initialCat = "all" }: { initialCat?: string }) {
  const [cat, setCat] = useState<Category | "all">(CATS.includes(initialCat as Category) ? (initialCat as Category) : "all");
  const [sort, setSort] = useState<keyof typeof SORTS>("featured");
  const [q, setQ] = useState("");
  const [roast, setRoast] = useState<Roast | "All">("All");

  const needle = q.trim().toLowerCase();
  const list = products
    .filter(
      (p) =>
        (cat === "all" || p.category === cat) &&
        (roast === "All" || p.roast === roast) &&
        [p.name, p.origin, p.blurb, ...(p.notes ?? []), ...(p.blend ?? [])].join(" ").toLowerCase().includes(needle),
    )
    .sort(SORTS[sort]);

  return (
    <>
      <div className="-mx-5 bg-paper px-5 py-3 sm:sticky sm:top-[4.5rem] sm:z-20 md:-mx-10 md:px-10 lg:-mx-16 lg:px-16">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          {/* Category chips: one swipeable row on phones */}
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => (setCat(c), setRoast("All"))}
                aria-pressed={cat === c}
                className={`h-11 shrink-0 rounded-[var(--radius-ctl)] px-4 text-[15px] font-medium transition ${cat === c ? "bg-ink text-cream" : "bg-surface hover:bg-[#ddd6cb]"}`}
              >
                {c === "all" ? "All products" : CATEGORIES[c].name}
              </button>
            ))}
          </div>
          {cat === "coffee" && (
            <div className="grid grid-cols-4 gap-2 sm:flex">
              {(["All", "Light", "Medium", "Dark"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoast(r)}
                  aria-pressed={roast === r}
                  className={`h-10 rounded-[var(--radius-ctl)] px-2 text-[15px] transition sm:px-4 ${roast === r ? "bg-copper text-ink" : "bg-surface/60 hover:bg-surface"}`}
                >
                  {r === "All" ? "Any" : r}
                </button>
              ))}
            </div>
          )}
          {/* Search and sort share one row */}
          <div className="flex gap-2 lg:ml-auto">
            <input
              id="search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products"
              aria-label="Search products"
              className="h-11 min-w-0 flex-1 scroll-mt-40 rounded-[var(--radius-ctl)] bg-surface px-4 outline-none focus:ring-2 focus:ring-copper lg:w-64 lg:flex-none"
            />
            <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof SORTS)} className="h-11 w-[9.5rem] shrink-0 rounded-[var(--radius-ctl)] bg-surface px-3 text-[15px]" aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="name">Name, A to Z</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
            </select>
          </div>
        </div>
      </div>
      <p className="mt-6 text-[15px] text-muted" aria-live="polite">
        {list.length} {list.length === 1 ? "product" : "products"}
      </p>
      {list.length ? (
        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.slug} p={p} />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center">
          <p className="display text-3xl">No products match that search</p>
          <button onClick={() => (setCat("all"), setQ(""), setRoast("All"))} className="btn mt-6 bg-ink px-6 py-3.5 text-cream">
            Clear filters
          </button>
        </div>
      )}
    </>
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

export function TradeForm() {
  const [sent, setSent] = useState<string | null>(null);
  const field = "h-12 w-full rounded-[var(--radius-ctl)] bg-cream px-4 text-ink outline-none focus:ring-2 focus:ring-copper";
  if (sent)
    return (
      <div className="rounded-[var(--radius-media)] bg-cream p-8 text-ink">
        <p className="display text-3xl">Request received</p>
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
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-[15px]">Interested in</span>
        <select name="interest" className={field}>
          <option>Coffee beans</option>
          <option>Machines and servicing</option>
          <option>Turkish spice</option>
          <option>Private-label packaging</option>
          <option>Everything for a new site</option>
        </select>
      </label>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-[15px]">Tell us about your bar</span>
        <textarea name="message" rows={4} className="w-full rounded-[var(--radius-ctl)] bg-cream px-4 py-3 text-ink outline-none focus:ring-2 focus:ring-copper" />
      </label>
      <button className="btn h-14 bg-copper text-ink transition hover:bg-copper-light sm:col-span-2">Send request</button>
    </form>
  );
}

/* ---------------- Home: coffee range with roast filter ---------------- */

export function CoffeeRange() {
  const [roast, setRoast] = useState<Roast | "All">("All");
  const list = products.filter((p) => p.category === "coffee" && (roast === "All" || p.roast === roast));
  return (
    <>
      <div className="mt-10 grid grid-cols-4 gap-2 sm:flex sm:flex-wrap" role="group" aria-label="Filter by roast">
        {(["All", "Light", "Medium", "Dark"] as const).map((r) => (
          <button
            key={r}
            onClick={() => setRoast(r)}
            aria-pressed={roast === r}
            className={`h-11 rounded-[var(--radius-ctl)] px-2 text-[15px] font-medium transition sm:px-5 ${roast === r ? "bg-copper text-ink" : "bg-roast text-cream hover:bg-[#3a271b]"}`}
          >
            {r === "All" ? <>All<span className="hidden sm:inline"> roasts</span></> : r}
          </button>
        ))}
      </div>
      <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-14 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-3">
        {list.map((p) => (
          <ProductCard key={p.slug} p={p} dark />
        ))}
      </div>
    </>
  );
}

/* ---------------- Home: machine selector ---------------- */

export function MachineSelector() {
  const machines = products.filter((p) => p.category === "machines");
  const [i, setI] = useState(0);
  const m = machines[i];
  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] bg-roast lg:col-span-6">
        {machines.map((x, j) => (
          <Image
            key={x.slug}
            src={x.image}
            alt={x.imageAlt}
            fill
            sizes="(min-width:1024px) 45vw, 100vw"
            className={`object-cover transition-[opacity,filter] duration-300 ease-[ease] ${j === i ? "opacity-100 blur-0" : "opacity-0 blur-[3px]"}`}
          />
        ))}
      </div>
      <div className="lg:col-span-5 lg:col-start-8">
        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap" role="tablist" aria-label="Machines">
          {machines.map((x, j) => (
            <button
              key={x.slug}
              role="tab"
              aria-selected={j === i}
              onClick={() => setI(j)}
              className={`h-11 rounded-[var(--radius-ctl)] px-4 text-[15px] font-medium transition ${j === i ? "bg-ink text-cream" : "bg-surface hover:bg-[#ddcfba]"}`}
            >
              {x.name.replace("Maverick ", "")}
            </button>
          ))}
        </div>
        <h3 className="display mt-8 text-[clamp(2.25rem,3.6vw,3.25rem)]">{m.name}</h3>
        <p className="mt-3 max-w-[44ch] text-lg leading-relaxed">{m.blurb}</p>
        <dl className="mt-8 grid grid-cols-[8rem_1fr] gap-y-3 rounded-[var(--radius-media)] bg-surface p-6">
          {m.specs!.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-xl">{m.price ? <>Trade price from <strong className="tabular-nums">{gbp(m.price)}</strong></> : "Priced per installation"}</p>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <Link href="/#quote" className="btn bg-ink px-4 py-4 text-center text-cream transition hover:bg-roast sm:px-7">
            Request a demo
          </Link>
          <Link href={`/shop/${m.slug}`} className="btn bg-surface px-4 py-4 text-center transition hover:bg-[#ddcfba] sm:px-7">
            Full specification
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Process illustrations ---------------- */

/**
 * Technical line drawings of the four steps, animated with SVG SMIL so motion paths and
 * rotations stay exact. Paused for visitors who prefer reduced motion.
 */
export function ProcessArt({ step }: { step: "sourced" | "roasted" | "engineered" | "delivered" }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) ref.current?.pauseAnimations();
  }, []);
  const ink = { fill: "none", stroke: "var(--color-ink)", strokeWidth: 1.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const copper = "var(--color-copper-dark)";
  const bean = (x: number, y: number, r = 0, k = 0) => (
    <g key={`${x}-${y}-${k}`} transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse rx="3.2" ry="4.4" fill={copper} />
      <path d="M0 -3.8c-1.4 1.8 1.4 5.8 0 7.6" stroke="var(--color-cream)" strokeWidth="0.8" fill="none" />
    </g>
  );

  return (
    <svg ref={ref} viewBox="0 0 200 120" className="h-36 w-full" aria-hidden>
      {step === "sourced" && (
        <g {...ink}>
          {/* jute sack */}
          <path d="M60 112c-5-20-5-40 3-53 3-5 7-8 10-10h54c3 2 7 5 10 10 8 13 8 33 3 53z" />
          <ellipse cx="100" cy="49" rx="27" ry="4.5" />
          <path d="M66 72h68M64 92h72" strokeDasharray="1.5 3" strokeWidth="1" opacity=".55" />
          <text x="100" y="84" textAnchor="middle" fontSize="8" letterSpacing="1.2" fill="var(--color-ink)" stroke="none" fontFamily="var(--font-display)" fontWeight="600">
            COLOMBIA · HUILA
          </text>
          <text x="100" y="104" textAnchor="middle" fontSize="6" letterSpacing="1" fill="var(--color-muted)" stroke="none" fontFamily="var(--font-display)">
            GREEN COFFEE · 70 KG
          </text>
          {bean(92, 46, 30)}
          {bean(101, 45, -20)}
          {bean(109, 46, 50)}
          {/* scoop */}
          <path d="M150 6l26-8M122 30c-4-6-3-13 2-17l26-7 4 14c1 6-3 11-9 12z" />
          {/* falling beans */}
          {[0, 0.6, 1.2].map((d, i) => (
            <g key={i}>
              {bean(0, 0, 0, i)}
              <animateMotion dur="1.8s" begin={`${d}s`} repeatCount="indefinite" path="M124 30 C118 34 108 38 102 46" keyTimes="0;1" keySplines=".5 0 .9 .6" calcMode="spline" />
              <animateTransform attributeName="transform" type="rotate" additive="sum" from="0" to="220" dur="1.8s" begin={`${d}s`} repeatCount="indefinite" />
            </g>
          ))}
        </g>
      )}

      {step === "roasted" && (
        <g {...ink}>
          {/* hopper and neck */}
          <path d="M66 8h34l-9 16H75z" />
          <path d="M79 24v8M87 24v8" />
          {/* drum housing */}
          <rect x="52" y="32" width="64" height="44" rx="5" />
          <circle cx="78" cy="54" r="14" />
          <circle cx="78" cy="54" r="10" strokeWidth="1" opacity=".6" />
          <path d="M64 54h-6" strokeWidth="2.2" />
          <circle cx="104" cy="42" r="3.5" />
          <path d="M104 48v20" strokeDasharray="2 2" strokeWidth="1" opacity=".6" />
          {/* chimney and smoke */}
          <path d="M116 44h10V6h6v70h-6" />
          {[0, 1.2].map((d, i) => (
            <path key={i} d="M129 4c-3-4 3-6 0-10" stroke="var(--color-muted)" strokeWidth="1" opacity="0">
              <animate attributeName="opacity" values="0;.7;0" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
              <animateTransform attributeName="transform" type="translate" values="0 6;2 -4" dur="2.4s" begin={`${d}s`} repeatCount="indefinite" />
            </path>
          ))}
          {/* stand */}
          <path d="M58 76v36M110 76v36M52 112h64" />
          {/* chute into cooling tray */}
          <path d="M70 66l-12 16M78 68l-12 16" />
          {[0, 0.5, 1].map((d, i) => (
            <g key={i}>
              {bean(0, 0, 0, i)}
              <animateMotion dur="1.5s" begin={`${d}s`} repeatCount="indefinite" path="M72 66 L60 86 L58 92" />
            </g>
          ))}
          {/* cooling tray in perspective with rotating stirring arm */}
          <path d="M18 92v8c0 4 18 8 40 8s40-4 40-8v-8" />
          <ellipse cx="58" cy="92" rx="40" ry="8" fill="var(--color-cream)" />
          {[[38, 93, 20], [46, 96, -30], [68, 95, 60], [76, 91, -10], [56, 90, 40], [84, 94, 15]].map(([x, y, r], i) => bean(x, y, r, i + 10))}
          <g transform="translate(58 92) scale(1 .2)">
            <g>
              <path d="M-34 0H34M0 -34V34" stroke="var(--color-ink)" strokeWidth="1.6" />
              <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="5s" repeatCount="indefinite" />
            </g>
          </g>
          <path d="M58 92v-16" />
        </g>
      )}

      {step === "engineered" && (
        <g {...ink}>
          {/* machine head */}
          <path d="M30 6h140v28H30z" />
          <path d="M30 14h140" strokeWidth="1" opacity=".5" />
          {/* pressure gauge */}
          <circle cx="146" cy="22" r="9" />
          {[-120, -60, 0, 60, 120].map((a) => (
            <path key={a} d="M146 14.5v2" transform={`rotate(${a} 146 22)`} strokeWidth="1" />
          ))}
          <path d="M146 22v-6.5" stroke={copper} strokeWidth="1.6">
            <animateTransform attributeName="transform" type="rotate" values="-120 146 22;45 146 22;38 146 22;42 146 22;40 146 22;-120 146 22" keyTimes="0;.25;.35;.45;.9;1" dur="6s" repeatCount="indefinite" />
          </path>
          {/* group head and portafilter */}
          <path d="M80 34h40v6H80z" />
          <path d="M76 40h48l-3 9H79z" />
          <path d="M124 43h44c3 0 3 4 0 4h-44" />
          <path d="M92 49v5M108 49v5" />
          {/* twin streams */}
          {[92, 108].map((x) => (
            <path key={x} d={`M${x} 55V${x === 92 ? 86 : 86}`} stroke={copper} strokeWidth="1.4" strokeDasharray="4 3">
              <animate attributeName="stroke-dashoffset" from="14" to="0" dur=".6s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;.08;.85;.9;1" dur="6s" repeatCount="indefinite" />
            </path>
          ))}
          {/* demitasse with rising crema */}
          <clipPath id="cup">
            <path d="M84 86h32l-3 14c-1 4-5 5-13 5s-12-1-13-5z" />
          </clipPath>
          <rect x="84" y="105" width="32" height="20" fill={copper} clipPath="url(#cup)">
            <animate attributeName="y" values="105;105;93;93;105" keyTimes="0;.1;.85;.95;1" dur="6s" repeatCount="indefinite" />
          </rect>
          <path d="M84 86h32l-3 14c-1 4-5 5-13 5s-12-1-13-5z" />
          <path d="M115 90h3a4 4 0 0 1 0 8h-5" />
          <path d="M76 108h48" />
          {/* drip tray */}
          <path d="M40 112h120M40 116h120" />
          {[48, 60, 72, 128, 140, 152].map((x) => (
            <path key={x} d={`M${x} 112v4`} strokeWidth="1" opacity=".6" />
          ))}
        </g>
      )}

      {step === "delivered" && (
        <g {...ink}>
          {/* wharf roastery: sawtooth roof */}
          <path d="M10 104V72l16-10v10l16-10v10l16-10v42" />
          <path d="M22 104V88h12v16M44 82h8v8h-8z" />
          <path d="M52 62V50h4v6" />
          {/* café */}
          <path d="M146 104V74h44v30" />
          <path d="M142 74l4-10h44l4 10z" />
          <path d="M150 64l-4 10M160 64l-2 10M170 64v10M180 64l2 10" strokeWidth="1" opacity=".7" />
          <path d="M152 104V86h12v18M170 84h14v10h-14z" />
          <path d="M175 81h4c0 3-1 4-2 4s-2-1-2-4zM179 82h1a1 1 0 0 1 0 2h-1" strokeWidth="1" />
          {/* ground */}
          <path d="M4 104h192" />
          {/* route */}
          {/* road with lane markings moving under the van */}
          <path d="M58 110h90" strokeDasharray="6 5" stroke="var(--color-muted)" strokeWidth="1.2">
            <animate attributeName="stroke-dashoffset" from="0" to="22" dur="1s" repeatCount="indefinite" />
          </path>
          <path id="route" d="M60 104H144" stroke="none" />
          {/* van following the route */}
          <g>
            <g transform="translate(-9 -14)">
              <path d="M1 3h10v8H1zM11 6h4l3 3v2h-7z" fill="var(--color-cream)" stroke="var(--color-ink)" strokeWidth="1.2" />
              <circle cx="5" cy="12" r="1.8" fill="var(--color-ink)" />
              <circle cx="14" cy="12" r="1.8" fill="var(--color-ink)" />
              <ellipse cx="6" cy="7" rx="1.6" ry="2.2" fill={copper} />
            </g>
            <animateMotion dur="5s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.85;1" calcMode="linear">
              <mpath href="#route" />
            </animateMotion>
          </g>
        </g>
      )}
    </svg>
  );
}

/* ---------------- Mobile menu ---------------- */

const MENU: [string, string, string][] = [
  ["Coffee", "/shop?cat=coffee", "Single origins and signature blends"],
  ["Machines", "/shop?cat=machines", "M-3 Tower, M-2 Bar, Mill G1"],
  ["Spice", "/shop?cat=spices", "Anatolian and Ottoman blends"],
  ["Process", "/#process", "Sourced to delivered"],
  ["Our story", "/#story", "On Anatolia Wharf since 1998"],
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
