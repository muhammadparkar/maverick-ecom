import Link from "next/link";
import Image from "next/image";
import { getProduct, CATEGORIES, COMPANY, gbp, type Category } from "@/lib/products";
import { TradeForm, CollectionRow, OriginExplorer } from "./client";

const WRAP = "mx-auto max-w-[1600px] px-5 md:px-10 lg:px-16";
const H2 = "text-[clamp(1.75rem,2.6vw,2.4rem)] font-semibold tracking-tight";

// Benefits strip under the hero: icon path, title, line
const TRUST: [string, string, string][] = [
  ["M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18", "Roasted in London since 1998", "Small batches on Anatolia Wharf"],
  ["M12 3c2 3 4 5 4 9a4 4 0 0 1-8 0c0-4 2-6 4-9Z", "Roast to dispatch in 48 h", "Every bag roasted to order"],
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 1 0 0-.01M17 19a1.5 1.5 0 1 0 0-.01", "Next working day delivery", "Free on mainland UK orders over £250"],
  ["M4 5h16v14H4zM4 9h16M8 14h3", "30-day trade terms", "Invoice accounts for approved businesses"],
];

const CAT_LIST: Category[] = ["coffee", "machines", "spices"];
const COFFEE_ROW = ["maverick-house-blend", "espresso-forte", "twilight-blend", "yirgacheffe", "antigua-reserve", "sidamo-heirloom"];
const SPICE_ROW = ["urfa-chilli-flake", "anatolian-sumac-blend", "ottoman-spice-mix", "baharat-seven-spice"];
const FEATURED_MACHINES = ["m-3-tower", "mill-g1"];

const BENEFITS = [
  "Volume price breaks on every product, applied automatically",
  "30-day invoice terms for approved accounts",
  "One account manager for coffee, machines and spice",
  "Free cupping sample pack for new accounts",
  "Private-label packaging from 50 units",
];

const SERVICE_LEVELS: [string, string, string][] = [
  ["10 days", "Installation", "From order, including water treatment and calibration"],
  ["2 × a year", "Preventive service", "Scheduled visits on a fixed annual fee"],
  ["Next day", "Breakdown callout", "Across London and the M25"],
  ["Same day", "Spare parts", "Common parts dispatched from stock"],
  ["On site", "Training", "Barista training at your bar or ours"],
];

const PARTNERS = ["Kaya Coffee House", "Brooks & Co", "Demir Fine Foods", "Harbour Roasters", "The Daily Grind", "Anatolia Deli", "Meridian Cafés", "Wharf & Bean"];

const REVIEWS = [
  { avatar: "/img/site/avatar-1.jpg", name: "Aylin Kaya", role: "Owner, Kaya Coffee House", quote: "Three sites, one invoice, and the House Blend tastes the same in every one. The M-2s have not missed a morning." },
  { avatar: "/img/site/avatar-2.jpg", name: "Daniel Brooks", role: "Head Roaster, Brooks & Co", quote: "The trade desk knows coffee. Samples arrive fast, roast profiles are shared openly, and our grinders are serviced on time." },
  { avatar: "/img/site/avatar-3.jpg", name: "Mehmet Demir", role: "Buyer, Demir Fine Foods", quote: "The Anatolian blends sell out on our deli counter every week, and the margins work." },
];

const FAQ = [
  ["What are your minimum orders?", "Coffee starts at 5 kg per blend, with trade pricing from 25 kg and again at 100 kg. Spice starts at 12 packs. Machines are sold individually, with volume pricing for multi-site rollouts."],
  ["Can I try the coffee before opening an account?", "Yes. Every new trade account receives a free cupping sample pack of our current blends and single origins."],
  ["Do you offer private label?", "Yes: custom labels, valve bags and retail-ready cases from 50 units."],
  ["How fast is delivery?", "We roast to order and dispatch within 48 hours. Mainland UK deliveries arrive the next working day."],
  ["Do you service machines you didn't sell?", "Our engineers service most major commercial espresso machines and grinders, as well as our own."],
];

export default function Home() {
  return (
    <>
      {/* HERO: tinted text panel left, full-bleed product right */}
      <section id="top" className="grid lg:grid-cols-2 lg:h-[calc(100svh-4.5rem-5.5rem)] lg:min-h-[540px] lg:max-h-[720px]">
        <div className="intro-up flex flex-col justify-center bg-stone px-5 py-12 md:px-10 lg:py-16 lg:pl-16 lg:pr-12 min-[1600px]:pl-[calc((100vw-1600px)/2+4rem)]">
          <h1 className="display text-[7.6vw] leading-[0.92] text-ink sm:text-[6.2vw] lg:text-[min(3.5vw,4.2rem)]">
            {/* two lines at every width */}
            Wholesale coffee,
            <br className="sm:hidden" /> machines
            <br className="hidden sm:block" /> &amp; Turkish spice
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink/80">
            Freshly roasted on Anatolia Wharf, London. Beans, commercial espresso equipment and Anatolian spice blends for cafés,
            roasters and retailers, delivered across the UK next working day.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href="/shop" className="btn inline-flex h-13 items-center justify-center bg-ink px-12 text-cream transition-colors hover:bg-roast">
              Shop the range
            </Link>
            <Link href="#trade" className="font-medium underline decoration-copper decoration-2 underline-offset-[6px] transition-colors hover:text-copper-dark">
              Open a trade account
            </Link>
          </div>
        </div>
        <Link href="/shop/m-3-tower" className="group relative block aspect-[4/3] overflow-hidden bg-espresso lg:aspect-auto" aria-label="Maverick M-3 Tower, from £6,400 ex. VAT">
          <Image
            src="/img/hero-product.webp"
            alt="Maverick M-3 Tower three-group espresso machine in steel and copper, with coffee bags and spice tins"
            fill
            preload
            fetchPriority="high"
            sizes="(min-width:1024px) 50vw, 100vw"
            className="intro-up object-contain p-6 transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.02] lg:p-12"
            style={{ animationDelay: "150ms" }}
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-paper px-4 py-2 text-[14px] text-ink lg:bottom-6 lg:left-6">
            Maverick M-3 Tower <span className="text-muted">· from £6,400 ex. VAT</span>
          </span>
        </Link>
      </section>

      {/* BENEFITS STRIP */}
      <section className="bg-surface" aria-label="Why trade with Maverick">
        <ul data-stagger className={`${WRAP} grid grid-cols-1 gap-x-8 gap-y-5 py-6 sm:grid-cols-2 lg:grid-cols-4`}>
          {TRUST.map(([d, t, l]) => (
            <li key={t} className="flex items-center gap-4">
              <svg viewBox="0 0 24 24" className="size-7 shrink-0 text-copper-dark" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={d} />
              </svg>
              <span>
                <span className="block font-semibold">{t}</span>
                <span className="block text-[14px] text-muted">{l}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* SHOP YOUR WAY: three category cards */}
      <section className={`${WRAP} py-20 lg:py-24`} aria-labelledby="cat-title">
        <div className="text-center">
          <h2 id="cat-title" className={H2}>Shop the range</h2>
          <p className="mt-2 text-muted">Coffee, machines and spice, on one trade account.</p>
        </div>
        <div data-stagger className="mt-10 grid gap-4 md:grid-cols-3 lg:gap-6">
          {CAT_LIST.map((c) => (
            <Link key={c} href={`/shop?cat=${c}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] bg-roast md:aspect-[3/4]">
              <Image src={CATEGORIES[c].image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]" />
              <span className="absolute inset-x-0 bottom-0 h-2/3 bg-[linear-gradient(to_top,rgb(20_14_10/0.88),transparent)]" aria-hidden />
              <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                <span className="block text-2xl font-semibold">{CATEGORIES[c].name}</span>
                <span className="mt-1 block max-w-[34ch] text-[15px] text-white/80">{CATEGORIES[c].line}</span>
                <span className="btn mt-5 inline-flex h-11 items-center bg-paper px-8 text-ink transition-colors group-hover:bg-copper">Shop {CATEGORIES[c].short.toLowerCase()}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* OUR COFFEES */}
      <section className={`${WRAP} pb-20 lg:pb-24`}>
        <CollectionRow title="Our coffees" sub="Blends and single origins, roasted to order in London." href="/shop?cat=coffee" cta="Shop coffee" items={COFFEE_ROW} />
      </section>

      {/* ORIGINS */}
      <section className="bg-surface">
        <div className={`${WRAP} py-20 lg:py-24`}>
          <div className="mb-8 text-center">
            <h2 className={H2}>Taste your way around the origins</h2>
            <p className="mx-auto mt-2 max-w-[56ch] text-muted">Choose a coffee to see where it is grown, how it is processed and how it tastes in the cup.</p>
          </div>
          <OriginExplorer slugs={COFFEE_ROW} />
        </div>
      </section>

      {/* MACHINES: two feature cards, service levels beneath */}
      <section id="machines" className={`${WRAP} scroll-mt-20 py-20 lg:py-24`}>
        <div className="flex items-end justify-between gap-6">
          <div>
            <h2 className={H2}>Machines, installed and serviced</h2>
            <p className="mt-2 text-muted">Built and calibrated in London, installed by our own engineers.</p>
          </div>
          <Link href="/shop?cat=machines" className="btn hidden h-11 shrink-0 items-center bg-ink px-6 text-cream transition-colors hover:bg-roast sm:inline-flex">
            All machines
          </Link>
        </div>
        <div data-stagger className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-6">
          {FEATURED_MACHINES.map((slug) => {
            const m = getProduct(slug)!;
            return (
              <article key={slug} className="grid gap-6 rounded-[var(--radius-media)] bg-surface p-5 sm:grid-cols-2 lg:p-7">
                <div className="flex flex-col">
                  <p className="text-[13px] text-muted">{m.origin}</p>
                  <h3 className="mt-1 text-2xl font-semibold">{m.name}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{m.blurb}</p>
                  <p className="mt-4 text-[14px] text-muted">
                    {m.price === undefined ? "Price on request" : <>From <span className="text-[17px] font-semibold text-ink tabular-nums">{gbp(m.price)}</span> ex. VAT</>}
                  </p>
                  <Link href={`/shop/${slug}`} className="btn mt-5 inline-flex h-11 w-fit items-center bg-ink px-7 text-cream transition-colors hover:bg-roast sm:mt-auto">
                    View machine
                  </Link>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[calc(var(--radius-media)-4px)] bg-paper sm:aspect-auto sm:min-h-[260px]">
                  <Image src={m.image} alt={m.imageAlt} fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 90vw" className="object-cover" />
                </div>
              </article>
            );
          })}
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 lg:grid-cols-5 lg:gap-x-8">
          {SERVICE_LEVELS.map(([fig, t, d]) => (
            <li key={t}>
              <p className="display text-[1.6rem] leading-none text-copper-dark">{fig}</p>
              <p className="mt-2 font-semibold">{t}</p>
              <p className="text-[14px] text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* TURKISH SPICE */}
      <section className={`${WRAP} pb-20 lg:pb-24`}>
        <CollectionRow title="Turkish spice" sub="Anatolian and Ottoman blends, packed for kitchens and retail shelves." href="/shop?cat=spices" cta="Shop spice" items={SPICE_ROW} />
      </section>

      {/* STORY BANNER */}
      <section id="process" className="relative isolate scroll-mt-20 overflow-hidden bg-espresso text-cream">
        <span id="story" className="absolute -top-20" aria-hidden />
        <Image src="/img/site/bg-roaster.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-45 grayscale" />
        <div className={`${WRAP} py-24 lg:py-32`}>
          <div data-stagger className="max-w-[44rem]">
            <h2 className="text-[clamp(2rem,3.4vw,3rem)] font-semibold tracking-tight">Roasting on the wharf since 1998</h2>
            <p className="mt-5 text-[17px] leading-relaxed text-cream/85">
              Maverick Trading started as a single roaster on Anatolia Wharf in East London. We still roast there, build and test
              our machines there, and pack Anatolian spice from growers we have bought from for over twenty years.
            </p>
            <p className="mt-5 text-lg font-semibold">Sourced direct. Roasted to order. Installed by our own engineers.</p>
            <Link href="#trade" className="btn mt-8 inline-flex h-12 items-center bg-copper px-8 text-ink transition-colors hover:bg-copper-light">
              Open a trade account
            </Link>
          </div>
        </div>
      </section>

      {/* TRADE ACCOUNT */}
      <section id="trade" className={`${WRAP} scroll-mt-20 py-20 lg:py-24`}>
        <span id="quote" className="block scroll-mt-20" aria-hidden />
        <div className="grid overflow-hidden rounded-[var(--radius-media)] border border-line bg-paper lg:grid-cols-12">
          <div data-stagger className="bg-surface p-6 lg:col-span-5 lg:p-10">
            <h2 className={H2}>Open a trade account</h2>
            <p className="mt-3 max-w-[46ch] text-muted">For cafés, roasters, restaurants and retailers. One account for coffee, machines and spice.</p>
            <ul className="mt-8 space-y-3">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-3">
                  <svg viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 text-copper-dark" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-[15px] text-muted">
              Questions first? Trade desk{" "}
              <a href={COMPANY.phoneHref} className="text-ink underline decoration-copper decoration-2 underline-offset-[6px]">
                {COMPANY.phone}
              </a>
            </p>
          </div>
          <div data-reveal className="p-6 lg:col-span-7 lg:p-10">
            <TradeForm />
          </div>
        </div>
      </section>

      {/* CUSTOMERS */}
      <section className="bg-surface">
        <div className={`${WRAP} py-20 lg:py-24`}>
          <div className="text-center">
            <h2 className={H2}>Trusted by cafés, roasters and retailers</h2>
            <p className="mx-auto mt-3 max-w-[70ch] text-[15px] text-muted">{PARTNERS.join("  ·  ")}</p>
          </div>
          <div data-stagger className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-6">
            {REVIEWS.map((r) => (
              <figure key={r.name} className="flex flex-col rounded-[var(--radius-media)] bg-paper p-6 lg:p-8">
                <blockquote className="flex-1 text-[17px] leading-relaxed">&ldquo;{r.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-surface">
                    <Image src={r.avatar} alt="" fill sizes="48px" className="object-cover object-top" />
                  </span>
                  <span className="text-[15px] leading-snug">
                    <span className="block font-semibold">{r.name}</span>
                    <span className="text-muted">{r.role}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className={`${WRAP} py-20 lg:py-24`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div data-stagger className="lg:col-span-4">
            <h2 className={H2}>Trade questions</h2>
            <p className="mt-3 text-muted">
              Anything else? Call the trade desk on{" "}
              <a href={COMPANY.phoneHref} className="text-ink underline decoration-copper decoration-2 underline-offset-[6px]">
                {COMPANY.phone}
              </a>
            </p>
          </div>
          <div data-reveal className="space-y-3 lg:col-span-8">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group rounded-[var(--radius-media)] bg-surface px-5 py-4 lg:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper text-lg text-muted transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-[70ch] text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
