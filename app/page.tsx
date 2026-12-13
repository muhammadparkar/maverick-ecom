import Link from "next/link";
import Image from "next/image";
import { products, getProduct, SUBS, COMPANY, gbp, type Sub } from "@/lib/products";
import { TradeForm, CollectionRow, GalleryCard } from "./client";

const WRAP = "mx-auto max-w-[1600px] px-5 md:px-10 lg:px-16";
const H2 = "text-[clamp(1.6rem,2.4vw,2.1rem)] font-semibold tracking-tight";

const TRUST: [string, string][] = [
  ["Since 1998", "Roasting on Anatolia Wharf, London"],
  ["640+", "Trade accounts across the UK"],
  ["48 h", "Roast to dispatch"],
  ["Next working day", "Delivery to mainland UK"],
  ["30-day terms", "For approved trade accounts"],
];

const SUB_LIST: Sub[] = ["espresso", "single-origin", "machines", "grinders", "spice"];
const COFFEE_ROW = ["maverick-house-blend", "espresso-forte", "twilight-blend", "yirgacheffe", "antigua-reserve", "sidamo-heirloom"];
const SPICE_ROW = ["urfa-chilli-flake", "anatolian-sumac-blend", "ottoman-spice-mix", "baharat-seven-spice"];
const MACHINES = ["m-3-tower", "m-2-bar", "mill-g1"];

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

const PROCESS: [string, string, string, string][] = [
  ["/img/site/bag-1.jpg", "Green coffee in a jute sack", "Sourced", "Green coffee bought direct from 22 origins and cupped before every purchase; spice from Anatolian growers."],
  ["/img/site/bg-roaster.jpg", "Beans pouring from the drum roaster", "Roasted", "Small batches at our London facility, roasted to order and dispatched within 48 hours."],
  ["/img/espresso-faema.jpg", "Two-group espresso machine pulling a shot on the test bench", "Engineered", "Machines and grinders built, calibrated and tested in-house before they leave the wharf."],
  ["/img/site/g3.jpg", "A café counter supplied by Maverick", "Delivered", "Next working day to mainland UK, installed by our own engineers where needed."],
];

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
  const house = getProduct("maverick-house-blend")!;

  return (
    <>
      {/* HERO — giant wordmark, the machine breaking into it, product details either side */}
      <section id="top" className="relative isolate overflow-hidden bg-espresso text-cream">
        <div className="pointer-events-none absolute left-1/2 top-[62%] -z-10 aspect-square w-[min(120vw,1100px)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(61_38_23/0.75),transparent)]" aria-hidden />
        <div className="mx-auto flex max-w-[1600px] flex-col justify-center px-5 pb-8 pt-6 md:px-10 lg:h-[calc(100svh-4.5rem)] lg:min-h-[560px] lg:px-16 lg:pb-9 lg:pt-2">
          {/* wordmark sized to the container width */}
          <div className="@container">
            <h1 className="hero-word intro-word display select-none whitespace-nowrap text-center text-[26.4cqi] leading-[0.78] tracking-[-0.01em] text-cream lg:text-[min(26.4cqi,44svh)]" style={{ fontWeight: 800 }}>
              Maverick
              <span className="sr-only"> Trading: coffee, machines and Turkish spice under one roof</span>
            </h1>
          </div>

          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.1fr)_minmax(0,1fr)] lg:gap-10">
            {/* centre: the range, breaking into the wordmark */}
            <div className="relative z-10 -mt-[5%] lg:order-2 lg:-mx-[13%] lg:-mt-[13svh] lg:self-start min-[1700px]:!mx-0">
              {/* cheap halo: an espresso pool behind the machine so the letters melt into it (no filter cost on Safari) */}
              <div className="pointer-events-none absolute inset-x-[2%] -top-[10%] z-[5] h-[55%] bg-[radial-gradient(closest-side,rgb(26_17_11/0.95),rgb(26_17_11/0.6)_60%,transparent)]" aria-hidden />
              <Image
                src="/img/hero-product.webp"
                alt="Maverick three-group espresso machine in steel and copper, with bags of coffee, beans and tins of Turkish spice"
                width={1547}
                height={1180}
                preload
                fetchPriority="high"
                sizes="(min-width:1024px) 60vw, 100vw"
                className="intro-product relative z-10 mx-auto h-auto w-auto max-w-full lg:max-h-[66svh] min-[1700px]:!max-h-[60svh]"
              />
              <div className="absolute inset-x-[6%] bottom-[-2%] h-[12%] bg-[radial-gradient(closest-side,rgb(0_0_0/0.65),transparent)]" aria-hidden />
            </div>

            {/* left: featured machine */}
            <div className="intro-up relative z-10 lg:order-1 lg:pb-[9svh]" style={{ animationDelay: "900ms" }}>
              <h2 className="display text-3xl">Maverick M-3 Tower</h2>
              <p className="mt-2 max-w-[34ch] text-cream/85">
                Three-group, dual-boiler espresso machine for high-volume bars. Built and calibrated in London, installed by our
                engineers.
              </p>
              <p className="mt-4 text-xl">
                From <strong className="tabular-nums">£6,400</strong> <span className="text-[15px] text-cream/70">ex. VAT</span>
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:flex">
                <Link href="/shop/m-3-tower" className="btn whitespace-nowrap bg-copper px-5 py-3.5 text-center text-ink transition hover:bg-copper-light">
                  View machine
                </Link>
                <Link href="#quote" className="btn whitespace-nowrap px-5 py-3.5 text-center ring-1 ring-inset ring-cream/30 transition hover:bg-cream/10 hover:ring-cream/60">
                  Request a demo
                </Link>
              </div>
            </div>

            {/* right: bestseller card + trade link */}
            <div className="intro-up relative z-10 lg:order-3 lg:pb-[9svh]" style={{ animationDelay: "1020ms" }}>
              <Link
                href={`/shop/${house.slug}`}
                className="group flex gap-4 lg:block"
              >
                <span className="relative block aspect-square w-24 shrink-0 overflow-hidden rounded-[var(--radius-media)] bg-roast lg:aspect-[16/10] lg:max-h-[24svh] lg:w-full">
                  <Image src="/img/site/featured.jpg" alt="Flat white made with the Maverick House Blend" fill sizes="(min-width:1024px) 22vw, 96px" className="object-cover transition-transform duration-[400ms] group-hover:scale-[1.03]" />
                </span>
                <span className="block self-center lg:pt-4">
                  <span className="display block text-2xl">{house.name}</span>
                  <span className="mt-1 block text-[15px] text-cream/75">Our bestseller · {house.notes!.slice(0, 2).join(", ")}</span>
                  <span className="mt-3 flex items-center justify-between gap-3">
                    <span className="text-lg tabular-nums">
                      {gbp(house.price!)} <span className="text-[15px] text-cream/70">/ kg</span>
                    </span>
                    <span className="text-copper transition group-hover:translate-x-1" aria-hidden>
                      →
                    </span>
                  </span>
                </span>
              </Link>
              <Link href="#quote" className="mt-4 hidden items-center justify-between text-[15px] text-cream/80 underline-offset-4 hover:text-cream hover:underline lg:flex">
                Open a trade account <span aria-hidden>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST STRIP: bridges the brand hero and the storefront */}
      <section className="bg-roast text-cream" aria-label="Why trade with Maverick">
        <ul data-stagger className="mx-auto grid max-w-[1600px] grid-cols-2 gap-px bg-cream/10 lg:grid-cols-5">
          {TRUST.map(([v, l]) => (
            <li key={l} className="bg-roast px-5 py-5 last:col-span-2 md:px-8 lg:py-6 lg:last:col-span-1">
              <p className="text-lg font-semibold tabular-nums">{v}</p>
              <p className="text-[14px] text-cream/75">{l}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* CATEGORY GALLERY: tall image tiles, name and arrow on the photo */}
      <section className="py-16 lg:py-20" aria-labelledby="cat-title">
        <h2 id="cat-title" className="sr-only">Shop by category</h2>
        <div data-stagger className="flex snap-x snap-mandatory gap-2 overflow-x-auto px-2 [scrollbar-width:none] lg:grid lg:grid-cols-5 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
          {SUB_LIST.map((s) => {
            const n = products.filter((p) => p.sub === s).length;
            return (
              <Link key={s} href={`/shop?sub=${s}`} className="group relative block aspect-[3/4.4] w-[70vw] shrink-0 snap-start overflow-hidden rounded-[var(--radius-media)] bg-roast sm:w-[42vw] lg:w-auto">
                <Image src={SUBS[s].image} alt="" fill sizes="(min-width:1024px) 20vw, 70vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.05]" />
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(20_14_10/0.82),transparent)]" aria-hidden />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 text-white lg:p-5">
                  <span>
                    <span className="block text-xl font-semibold leading-tight lg:text-[1.35rem]">{SUBS[s].name}</span>
                    <span className="mt-0.5 block text-[14px] text-white/75">
                      {n} {n === 1 ? "product" : "products"}
                    </span>
                  </span>
                  <span className="text-xl transition-transform duration-300 group-hover:translate-x-1" aria-hidden>
                    →
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* COLLECTION ROWS */}
      <section className="bg-paper">
        <div className={`${WRAP} space-y-20 py-20 lg:py-24`}>
          <CollectionRow title="Coffee" href="/shop?cat=coffee" items={COFFEE_ROW} />
          <CollectionRow title="Turkish spice" href="/shop?cat=spices" items={SPICE_ROW} />
        </div>
      </section>

      {/* TRADE ACCOUNTS: benefits beside the application, no boxes */}
      <section id="trade" className={`${WRAP} scroll-mt-20 py-20 lg:py-28`}>
        <span id="quote" className="block scroll-mt-20" aria-hidden />
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-stagger className="lg:col-span-5">
            <h2 className={H2}>Open a trade account</h2>
            <p className="mt-3 max-w-[46ch] text-muted">
              For cafés, roasters, restaurants and retailers. One account for coffee, machines and spice.
            </p>
            <ul className="mt-8 space-y-3">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-3">
                  <svg viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 text-copper-dark" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                    <path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal className="lg:col-span-7">
            <TradeForm />
          </div>
        </div>
      </section>

      {/* MACHINES AND SERVICE */}
      <section id="machines" className="scroll-mt-20 bg-paper">
        <div className={`${WRAP} grid gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28`}>
          <div data-stagger className="lg:col-span-4">
            <h2 className={H2}>Machines, installed and serviced</h2>
            <p className="mt-3 text-muted">Built and calibrated in London, installed by our own engineers.</p>
            <ul data-stagger className="mt-8 divide-y divide-line border-y border-line">
              {SERVICE_LEVELS.map(([fig, t, d]) => (
                <li key={t} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 py-4">
                  <span className="display text-[1.6rem] leading-none text-copper-dark">{fig}</span>
                  <span>
                    <span className="block font-semibold">{t}</span>
                    <span className="block text-[15px] text-muted">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
            <a href={COMPANY.phoneHref} className="mt-8 inline-block text-[15px] underline decoration-copper decoration-2 underline-offset-[6px] transition-colors hover:text-copper-dark">
              Book a site survey · {COMPANY.phone}
            </a>
          </div>
          <div data-stagger className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:col-span-8">
            {MACHINES.map((s) => (
              <GalleryCard key={s} p={getProduct(s)!} />
            ))}
          </div>
        </div>
      </section>

      {/* HOW WE WORK */}
      <section id="process" className={`${WRAP} scroll-mt-20 py-20 lg:py-28`}>
        <span id="story" className="block scroll-mt-20" aria-hidden />
        <div data-stagger className="max-w-[60ch]">
          <h2 className={H2}>From source to your counter</h2>
          <p className="mt-3 text-muted">
            Maverick Trading started in 1998 as a single roaster on Anatolia Wharf in East London. We still roast there.
          </p>
        </div>
        <ol data-stagger className="relative mt-12 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {PROCESS.map(([img, alt, t, d], i) => (
            <li key={t} className="relative">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] bg-surface">
                <Image src={img} alt={alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
              </div>
              <div className="mt-5 flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[14px] font-semibold tabular-nums text-white">{i + 1}</span>
                <span className="draw-x h-px flex-1 bg-line" aria-hidden />
                {i < PROCESS.length - 1 && <span className="text-muted" aria-hidden>→</span>}
              </div>
              <h3 className="mt-4 text-lg font-semibold">{t}</h3>
              <p className="mt-1 text-[15px] text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* CUSTOMERS */}
      <section className="bg-paper">
        <div className={`${WRAP} py-20 lg:py-28`}>
          <h2 data-reveal className={H2}>Trusted by cafés, roasters and retailers</h2>
          <ul data-stagger className="mt-8 grid grid-cols-2 border-l border-t border-line sm:grid-cols-4">
            {PARTNERS.map((n) => (
              <li key={n} className="display flex h-20 items-center justify-center border-b border-r border-line px-3 text-center text-[1.15rem] leading-tight text-muted lg:h-24 lg:text-[1.35rem]">
                {n}
              </li>
            ))}
          </ul>
          <div data-stagger className="mt-14 grid gap-10 lg:grid-cols-3 lg:gap-12">
            {REVIEWS.map((r) => (
              <figure key={r.name} className="flex flex-col">
                <span className="display text-5xl leading-none text-copper" aria-hidden>&ldquo;</span>
                <blockquote className="mt-2 flex-1 text-[17px] leading-relaxed">{r.quote}</blockquote>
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
      <section className={`${WRAP} py-20 lg:py-28`}>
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
          <div data-reveal className="lg:col-span-8">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group border-b border-line py-5 first:pt-0">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-medium">
                  {q}
                  <span className="text-xl text-muted transition-transform group-open:rotate-45" aria-hidden>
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
