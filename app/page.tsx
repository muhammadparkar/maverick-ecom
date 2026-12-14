import Link from "next/link";
import Image from "next/image";
import { getProduct, CATEGORIES, COMPANY, money, type Category } from "@/lib/products";
import { TradeForm, CollectionRow, OriginExplorer } from "./client";
import { ButtonLink, SectionHeader } from "./ds";


// Hero photo marquee: [src, alt], all shown at one size
const HERO_STRIP: [string, string][] = [
  ["/img/site/bag-1.jpg", "Roasted coffee beans spilling from a jute sack"],
  ["/img/site/machine-1.jpg", "Espresso pouring from a commercial machine"],
  ["/img/site/spice-2.jpg", "Bowls of Turkish spice blends"],
  ["/img/site/featured.jpg", "Flat white with latte art"],
  ["/img/hero-bench.webp", "Portafilter among coffee beans and whole spice on the bench"],
  ["/img/site/spice-1.jpg", "Turkish spice blends in a market"],
  ["/img/site/bg-roaster.jpg", "Beans pouring from the drum roaster"],
  ["/img/site/spice-3.jpg", "Spice jars on a shelf"],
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
      {/* HERO: centred offer, then a row of photographs of varied heights, bottom-aligned and cropped at both edges.
          Light ground; runs up under the transparent header */}
      <section id="top" className="-mt-[calc(4.5rem+1px)] flex flex-col justify-between gap-12 overflow-x-hidden bg-page pb-12 pt-[calc(4.5rem+2.5rem)] text-ink sm:pb-16 lg:pb-20 sm:gap-16 sm:pt-[calc(4.5rem+4rem)] lg:min-h-[100svh] lg:gap-20 lg:pt-[calc(4.5rem+5rem)]">
        <div className="wrap intro-up flex flex-col items-center gap-7 text-center">
          <h1 className="display text-[clamp(2.4rem,6.4vw,5.6rem)] leading-[0.95] tracking-[-0.01em]">
            <span className="sr-only">Wholesale </span>
            Coffee, machines &amp; spice
            <br />
            for the{" "}
            <span className="relative inline-block text-copper-dark">
              trade
              {/* hand-drawn underline, one solid stroke in copper */}
              <svg viewBox="0 0 223 12" fill="none" className="absolute inset-x-0 -bottom-1 w-full translate-y-1/2 text-copper" aria-hidden>
                <path
                  d="M1.117 10.428C39.784 4.973 75.907 2.705 114.894 1.989C143.706 1.46 175.684.314 204.212 3.316C209.925 3.605 215.144 4.599 221.535 5.746"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="max-w-[44ch] text-lead text-muted">
            Roasted on Anatolia Wharf since 1998, supplying cafés, roasters and retailers with beans, commercial espresso
            machines and Turkish spice.
          </p>

          <ButtonLink href="/shop" variant="primary" size="lg">
            Shop the range
            <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 10h12M11 5l5 5-5 5" />
            </svg>
          </ButtonLink>
        </div>

        {/* photo marquee: evenly sized cards drifting left on a seamless loop (the set is rendered twice; the track moves
            by exactly one set). Pauses on hover; still for reduced motion */}
        <div className="marquee group/marquee relative w-full overflow-hidden" aria-label="From our range">
          <div className="marquee-track flex w-max gap-4 group-hover/marquee:[animation-play-state:paused] sm:gap-6">
            {[...HERO_STRIP, ...HERO_STRIP].map(([src, alt], n) => (
              <div
                key={n}
                className="relative aspect-[4/5] w-[clamp(180px,22vw,330px)] shrink-0 overflow-hidden rounded-[20px] bg-surface"
                aria-hidden={n >= HERO_STRIP.length}
              >
                <Image src={src} alt={n < HERO_STRIP.length ? alt : ""} fill preload={n < 4} sizes="(min-width:1024px) 22vw, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SHOP THE RANGE */}
      <section id="range" className="scroll-mt-20 bg-espresso text-cream" aria-labelledby="cat-title">
        <div className="wrap section-y">
        <SectionHeader id="cat-title" title="Coffee, machines and spice" intro="Three lines, one trade account, one delivery." align="center" invert />
        <div data-stagger className="mt-10 grid gap-3 md:grid-cols-3 md:gap-4 lg:gap-6">
          {CAT_LIST.map((c) => (
            <Link key={c} href={`/shop?cat=${c}`} className="group relative block aspect-[16/10] overflow-hidden bg-roast md:aspect-[3/4]">
              <Image src={CATEGORIES[c].image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
              <span className="absolute inset-x-0 bottom-0 h-2/3 bg-[linear-gradient(to_top,rgb(20_14_10/0.88),transparent)]" aria-hidden />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white md:block lg:p-6">
                <span>
                  <span className="block text-h3 font-semibold">{CATEGORIES[c].name}</span>
                  <span className="mt-1 hidden max-w-[34ch] text-body text-white/80 md:block">{CATEGORIES[c].line}</span>
                </span>
                <span className="btn inline-flex h-10 shrink-0 items-center bg-paper px-5 text-[15px] text-ink transition-colors group-hover:bg-cream md:mt-5 md:h-11 md:px-6 md:text-[16px]">
                  Shop {CATEGORIES[c].short.toLowerCase()}
                </span>
              </span>
            </Link>
          ))}
        </div>
        </div>
      </section>

      {/* OUR COFFEES */}
      <section className="wrap section-y">
        <CollectionRow title="Our coffees" sub="Blends and single origins, roasted to order in London." href="/shop?cat=coffee" cta="Shop coffee" items={COFFEE_ROW} />
      </section>

      {/* ORIGINS */}
      <section className="bg-surface">
        <div className="wrap section-y">
          <SectionHeader title="Taste the origins" intro="Choose a coffee to see where it is grown, how it is processed and how it tastes in the cup." align="center" />
          <div className="mt-8">
            <OriginExplorer slugs={COFFEE_ROW} />
          </div>
        </div>
      </section>

      {/* MACHINES */}
      <section id="machines" className="wrap section-y scroll-mt-20">
        <SectionHeader title="Machines, installed and serviced" intro="Built and calibrated in London, installed by our own engineers." action={{ href: "/shop?cat=machines", label: "All machines" }} />
        <div data-stagger className="mt-10 grid gap-4 lg:grid-cols-2 lg:gap-6">
          {FEATURED_MACHINES.map((slug) => {
            const m = getProduct(slug)!;
            return (
              <article key={slug} className="grid gap-5 border border-line bg-paper p-4 sm:grid-cols-2 sm:gap-6 sm:p-5 lg:p-7">
                <div className="flex flex-col">
                  <p className="text-caption text-muted">{m.origin}</p>
                  <h3 className="mt-1 text-h3 font-semibold">{m.name}</h3>
                  <p className="mt-3 text-body text-muted">{m.blurb}</p>
                  <p className="mt-4 text-small text-muted">
                    {m.price === undefined ? "Price on request" : <>From <span className="text-body font-semibold text-ink tabular-nums">{money(m.price)}</span> ex. VAT</>}
                  </p>
                  <ButtonLink href={`/shop/${slug}`} variant="primary" size="md" className="mt-5 w-fit sm:mt-auto">
                    View machine
                  </ButtonLink>
                </div>
                <div className="relative -order-1 aspect-[16/10] overflow-hidden bg-surface sm:order-none sm:aspect-auto sm:min-h-[260px]">
                  <Image src={m.image} alt={m.imageAlt} fill sizes="(min-width:1024px) 22vw, (min-width:640px) 45vw, 90vw" className="object-cover" />
                </div>
              </article>
            );
          })}
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-10 lg:grid-cols-5 lg:gap-x-8">
          {SERVICE_LEVELS.map(([fig, t, d]) => (
            <li key={t}>
              <p className="display text-[1.6rem] leading-none text-copper-dark">{fig}</p>
              <p className="mt-2 font-semibold">{t}</p>
              <p className="text-small text-muted">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* TURKISH SPICE */}
      <section className="wrap pb-16 lg:pb-[88px]">
        <CollectionRow title="Turkish spice" sub="Anatolian and Ottoman blends, packed for kitchens and retail shelves." href="/shop?cat=spices" cta="Shop spice" items={SPICE_ROW} />
      </section>

      {/* STORY BANNER */}
      <section id="process" className="relative isolate scroll-mt-20 overflow-hidden bg-espresso text-cream">
        <span id="story" className="absolute -top-20" aria-hidden />
        <Image src="/img/site/bg-roaster.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-40 grayscale" />
        <div className="wrap py-24 lg:py-32">
          <div data-stagger className="max-w-[44rem]">
            <h2 className="display text-h2">Roasting on the wharf since 1998</h2>
            <p className="mt-5 text-lead text-cream/85">
              Maverick Trading started as a single roaster on Anatolia Wharf in East London. We still roast there, build and test
              our machines there, and pack Anatolian spice from growers we have bought from for over twenty years.
            </p>
            <p className="mt-5 text-lead font-semibold">Sourced direct. Roasted to order. Installed by our own engineers.</p>
            <ButtonLink href="#trade" variant="inverse" size="lg" className="mt-8">
              Open a trade account
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* TRADE ACCOUNT */}
      <section id="trade" className="wrap section-y scroll-mt-20">
        <span id="quote" className="block scroll-mt-20" aria-hidden />
        <div className="grid border border-line bg-paper lg:grid-cols-12">
          <div data-stagger className="bg-surface p-6 lg:col-span-5 lg:p-10">
            <h2 className="display text-h2">Open a trade account</h2>
            <p className="mt-4 max-w-[46ch] text-body text-muted">For cafés, roasters, restaurants and retailers. One account for coffee, machines and spice.</p>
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
            <p className="mt-8 text-small text-muted">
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

      {/* FAQ */}
      <section className="wrap section-y">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div data-stagger className="lg:col-span-4">
            <h2 className="display text-h2">Trade questions</h2>
            <p className="mt-4 text-body text-muted">
              Anything else? Call the trade desk on{" "}
              <a href={COMPANY.phoneHref} className="text-ink underline decoration-copper decoration-2 underline-offset-[6px]">
                {COMPANY.phone}
              </a>
            </p>
          </div>
          <div data-reveal className="border-t border-line lg:col-span-8">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-body font-semibold">
                  {q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-surface text-lg text-muted transition-transform group-open:rotate-45" aria-hidden>
                    +
                  </span>
                </summary>
                <p className="mt-2 max-w-[70ch] text-body text-muted">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
