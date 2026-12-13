import Link from "next/link";
import Image from "next/image";
import { products, getProduct, CATEGORIES, gbp, type Category } from "@/lib/products";
import { ProductCard, RoastScale, Bean } from "./ui";
import { CoffeeRange, MachineSelector, TradeForm, ProcessArt } from "./client";

const PARTNERS = ["Kaya Coffee House", "Brooks & Co", "Demir Fine Foods", "Harbour Roasters", "The Daily Grind", "Anatolia Deli", "Meridian Cafés", "Wharf & Bean"];

const ORIGINS = [
  ["Ethiopia", "1,800–2,200 m", "Yirgacheffe & Sidamo"],
  ["Colombia", "1,500–1,900 m", "Huila & Nariño"],
  ["Guatemala", "1,500–1,700 m", "Antigua"],
  ["Türkiye", "Spice country", "Anatolia & Marmara"],
];

const SERVICES = [
  ["Roast to your spec", "Tell us your machine, menu and milk. We profile a roast for your bar and hold it batch to batch."],
  ["Install and servicing", "Our engineers install, calibrate and service Maverick machines and most major commercial brands."],
  ["Private-label packaging", "Your label on valve bags and retail-ready cases, from 50 units."],
  ["Nationwide logistics", "Mainland next-working-day delivery, pallet drops for multi-site groups."],
];

const PROCESS_ART = ["sourced", "roasted", "engineered", "delivered"] as const;

const PROCESS = [
  ["Sourced", "Green coffee bought direct from 22 origins and cupped before every purchase; spices from Anatolian growers."],
  ["Roasted", "Small batches at our London facility, roasted to order and dispatched within 48 hours."],
  ["Engineered", "Machines and grinders built, calibrated and tested in-house before they leave the wharf."],
  ["Delivered", "Next working day to mainland UK, installed by our own engineers where needed."],
];

const REVIEWS = [
  { name: "Aylin Kaya", role: "Owner, Kaya Coffee House", img: "/img/site/avatar-2.jpg", quote: "Three sites, one invoice, and the House Blend tastes the same in every one. The M-2s have not missed a morning." },
  { name: "Daniel Brooks", role: "Head Roaster, Brooks & Co", img: "/img/site/avatar-1.jpg", quote: "The trade desk knows coffee. Samples arrive fast, roast profiles are shared openly, and our grinders are serviced on time." },
  { name: "Mehmet Demir", role: "Buyer, Demir Fine Foods", img: "/img/site/avatar-3.jpg", quote: "The Anatolian blends sell out on our deli counter every week, and the margins work." },
];

const FAQ = [
  ["What are your minimum orders?", "Coffee starts at 5 kg per blend, with trade pricing from 25 kg and again at a full pallet. Spice starts at 12 units. Machines are sold individually, with volume pricing for multi-site rollouts."],
  ["Can I try the coffee before opening an account?", "Yes. Every new trade account receives a free cupping sample pack of our current blends and single origins."],
  ["Do you offer private label?", "Yes: custom labels, valve bags and retail-ready cases from 50 units."],
  ["How fast is delivery?", "We roast to order and dispatch within 48 hours. Mainland UK deliveries arrive the next working day."],
  ["Do you service machines you didn't sell?", "Our engineers service most major commercial espresso machines and grinders, as well as our own."],
];

const GALLERY = [
  ["/img/site/g1.jpg", "Café interior with long wooden tables", "lg:col-span-2 lg:row-span-2"],
  ["/img/site/g4.jpg", "Latte art in a white cup on a wooden table", ""],
  ["/img/site/g5.jpg", "Shelves of spices in a spice shop", ""],
  ["/img/site/g2.jpg", "Latte with rosetta art beside a plant", "lg:row-span-2"],
  ["/img/site/g3.jpg", "Coffee bar with espresso machine and grinders", "lg:col-span-2"],
  ["/img/site/g6.jpg", "Latte art seen from above", "lg:row-span-2"],
];

export default function Home() {
  const house = getProduct("maverick-house-blend")!;
  const spices = products.filter((p) => p.category === "spices");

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
            <div className="intro-up relative z-10 lg:order-1 lg:pb-4" style={{ animationDelay: "900ms" }}>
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
            <div className="intro-up relative z-10 lg:order-3 lg:pb-4" style={{ animationDelay: "1020ms" }}>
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

      {/* TRUSTED BY */}
      <section className="flex items-center overflow-hidden bg-roast text-cream" aria-label="Trusted by cafés and roasters nationwide">
        <p className="relative z-10 hidden shrink-0 bg-roast py-6 pl-10 pr-8 lg:pl-[max(4rem,calc((100vw-1600px)/2+4rem))] text-cream/70 md:block">
          Trusted by cafés and roasters
        </p>
        <div className="flex-1 overflow-hidden py-6">
          <ul className="ticker flex w-max items-center">
            {[...PARTNERS, ...PARTNERS].map((n, i) => (
              <li key={i} className="flex items-center" aria-hidden={i >= PARTNERS.length}>
                <span className="display whitespace-nowrap px-7 text-2xl text-cream/90">{n}</span>
                <Bean className="size-4 text-copper" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* THREE LINES */}
      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 lg:px-16">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Three lines, one standard</h2>
        <p className="mt-4 max-w-[52ch] text-lg">Everything the bar needs, from the beans in the hopper to the machine they go through and the spice on the counter.</p>
        <div className="mt-10 grid gap-3 md:mt-12 md:grid-cols-3 md:gap-5">
          {(["coffee", "machines", "spices"] as Category[]).map((c) => (
            <Link
              key={c}
              href={c === "coffee" ? "#coffee" : c === "machines" ? "#machines" : "#spice"}
              className="reveal group grid grid-cols-[6.5rem_1fr] items-center gap-4 rounded-[calc(var(--radius-media)+0.5rem)] bg-surface p-2 pr-4 md:block md:rounded-none md:bg-transparent md:p-0"
            >
              <div className="relative aspect-square overflow-hidden rounded-[var(--radius-media)] bg-roast md:aspect-[4/5]">
                <Image src={CATEGORIES[c].image} alt="" fill sizes="(min-width:768px) 33vw, 110px" className="object-cover transition-transform duration-[400ms] group-hover:scale-[1.03]" />
              </div>
              <div>
                <h3 className="display text-2xl md:mt-5 md:text-3xl">{CATEGORIES[c].name}</h3>
                <p className="mt-1 line-clamp-2 text-[15px] md:mt-2 md:line-clamp-none md:max-w-[40ch] md:text-base">{CATEGORIES[c].line}</p>
                <p className="mt-2 hidden font-semibold underline-offset-4 group-hover:underline md:mt-3 md:block">Explore →</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* COFFEE */}
      <section id="coffee" className="beans scroll-mt-20 bg-espresso text-cream">
        <div className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 lg:px-16">
          {/* Featured: House Blend */}
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] lg:col-span-5">
              <Image src="/img/site/featured.jpg" alt="Flat white with latte art on a café table" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <h2 className="display text-[clamp(3rem,5.4vw,5rem)]">{house.name}</h2>
              <p className="mt-4 text-xl italic text-cream/90">Our bestseller: {house.notes!.join(", ").toLowerCase()}</p>
              <RoastScale roast={house.roast!} dark label className="mt-5" />
              <p className="mt-6 max-w-[48ch] text-lg leading-relaxed text-cream/85">{house.blurb}</p>
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-x-4 gap-y-2 sm:gap-6">
                {[["Origin", house.origin], ["Process", house.process!], ["Trade price", `${gbp(house.price!)} / kg`]].map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-[14px] text-cream/70 sm:text-base">{k}</dt>
                    <dd className="mt-1 text-[15px] font-semibold sm:text-base">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-9 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
                <Link href={`/shop/${house.slug}`} className="btn bg-copper px-8 py-4 text-center text-ink transition hover:bg-copper-light">
                  Order the House Blend
                </Link>
                <Link href="#quote" className="btn bg-cream/10 px-8 py-4 text-center transition hover:bg-cream/20">
                  Request a sample
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-32 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Single origins and signature blends</h2>
            </div>
            <p className="max-w-md text-cream/85">Roasted to spec in small batches. Filter by roast to find the cup for your bar.</p>
          </div>
          <CoffeeRange />
        </div>
      </section>

      {/* ORIGINS */}
      <section id="origins" className="relative isolate scroll-mt-20 overflow-hidden bg-roast text-cream">
        <Image src="/img/beans-dark-01.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-30" />
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-28 md:px-10 lg:grid-cols-12 lg:px-16">
          <div className="lg:col-span-4">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Sourced across 22 origins</h2>
            <p className="mt-4 max-w-[40ch] text-lg text-cream/85">Every lot is cupped before we buy it. These are the regions our current range draws on most.</p>
          </div>
          <table className="w-full text-left lg:col-span-7 lg:col-start-6">
            <caption className="sr-only">Coffee and spice origins</caption>
            <tbody>
              {ORIGINS.map(([c, alt, r]) => (
                <tr key={c} className="border-t border-cream/20" /* taste-skill-ignore: real table */>
                  <th scope="row" className="py-5 pr-4 text-left font-normal">
                    <span className="display block text-3xl font-semibold">{c}</span>
                    <span className="mt-1 block text-[15px] text-cream/80 sm:hidden">{r}</span>
                  </th>
                  <td className="whitespace-nowrap py-5 text-right tabular-nums text-copper sm:pr-4 sm:text-left">{alt}</td>
                  <td className="hidden py-5 text-cream/85 sm:table-cell">{r}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* MACHINES */}
      <section id="machines" className="scroll-mt-20 mx-auto max-w-[1600px] px-5 py-28 md:px-10 lg:px-16">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Engineered for the café floor</h2>
        <p className="mb-12 mt-4 max-w-[56ch] text-lg">Built, calibrated and serviced in-house. Select a machine to see its specification.</p>
        <MachineSelector />
      </section>

      {/* SERVICES */}
      <section className="beans-light bg-surface">
        <div className="mx-auto grid max-w-[1600px] lg:grid-cols-2">
          <div className="relative min-h-[420px]">
            <Image src="/img/site/bg-roaster.jpg" alt="Freshly roasted beans pouring from a drum roaster" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="px-5 py-20 md:px-16 lg:py-28">
            <h2 className="display text-[clamp(2.5rem,4.2vw,3.75rem)]">What we do for the trade</h2>
            <dl className="mt-10 space-y-2">
              {SERVICES.map(([t, d]) => (
                <div key={t} className="reveal grid grid-cols-[auto_1fr] gap-x-4 rounded-[var(--radius-media)] bg-cream px-6 py-5">
                  <Bean className="mt-1.5 size-4 text-copper-dark" />
                  <dt className="display text-2xl">{t}</dt>
                  <dd className="col-start-2 mt-1">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* STORY */}
      <section id="story" className="scroll-mt-20 mx-auto grid max-w-[1600px] gap-12 px-5 py-28 md:px-10 lg:grid-cols-12 lg:items-center lg:px-16">
        <div className="reveal lg:col-span-6">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">From the source to your bar, since 1998</h2>
          <div className="mt-6 max-w-[54ch] space-y-5 text-lg leading-relaxed">
            <p>
              Maverick Trading started in 1998 as a single roaster on Anatolia Wharf in East London, supplying a handful of cafés
              with coffee and the spices our founders grew up with.
            </p>
            <p>
              We still roast on the wharf. Today we source from 22 origins, build and service our own machines, and supply more than
              640 trade partners across the country.
            </p>
          </div>
          <dl className="mt-10 flex flex-wrap gap-x-12 gap-y-6">
            {[["1998", "Established"], ["22", "Origins"], ["640+", "Trade partners"]].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse">
                <dt className="mt-1 text-muted">{l}</dt>
                <dd className="display text-5xl">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-media)] bg-roast lg:col-span-5 lg:col-start-8">
          <Image src="/img/site/story.jpg" alt="Inside Maverick Trading" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
        </div>
      </section>

      {/* SPICE */}
      <section id="spice" className="scroll-mt-20 bg-espresso text-cream">
        <div className="relative h-[52svh] min-h-[360px]">
          <Image src="/img/site/bazaar.jpg" alt="Spice stall in a covered bazaar" fill sizes="100vw" className="object-cover object-[50%_40%]" />
        </div>
        <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 lg:px-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Anatolian and Ottoman blends</h2>
            </div>
            <p className="max-w-md text-cream/85">Spice with a story, from the bazaars of Marmara to Eastern Anatolia. Sold in 250 g packs and cases of 12.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-14 sm:gap-x-5 lg:grid-cols-4">
            {spices.map((p) => (
              <ProductCard key={p.slug} p={p} dark />
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 lg:px-16">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Maverick on the bar</h2>
        <div className="mt-12 grid grid-flow-dense auto-rows-[200px] grid-cols-2 gap-3 lg:auto-rows-[260px] lg:grid-cols-4">
          {GALLERY.map(([src, alt, span]) => (
            <div key={src} className={`reveal relative overflow-hidden rounded-[var(--radius-media)] bg-roast ${span}`}>
              <Image src={src} alt={alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="beans-light scroll-mt-20 bg-surface">
        <div className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 lg:px-16">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Sourced to delivered</h2>
          <ol className="mt-12 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {PROCESS.map(([t, d], i) => (
              <li key={t} className="reveal rounded-[calc(var(--radius-media)+0.5rem)] bg-cream p-7">
                <ProcessArt step={PROCESS_ART[i]} />
                <h3 className="display mt-6 text-3xl">{t}</h3>
                <p className="mt-3">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="mx-auto max-w-[1600px] px-5 py-28 md:px-10 lg:px-16">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">What the bar says</h2>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {REVIEWS.map((r) => (
            <figure key={r.name} className="reveal flex flex-col rounded-[calc(var(--radius-media)+0.5rem)] bg-surface p-8">
              <blockquote className="text-xl leading-relaxed">{r.quote}</blockquote>
              <figcaption className="mt-auto flex items-center gap-4 pt-8">
                <Image src={r.img} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
                <span>
                  <strong className="block font-semibold">{r.name}</strong>
                  <span className="text-muted">{r.role}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="beans-light bg-surface">
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-28 md:px-10 lg:grid-cols-12 lg:px-16">
          <div className="lg:col-span-4">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">Trade questions</h2>
          </div>
          <div className="space-y-2 lg:col-span-7 lg:col-start-6">
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0} className="group rounded-[var(--radius-media)] bg-cream px-6 py-5">
                <summary className="flex cursor-pointer list-none justify-between gap-6 text-lg font-semibold">
                  {q} <span className="transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 max-w-[60ch] leading-relaxed">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section id="quote" className="relative isolate scroll-mt-20 overflow-hidden bg-espresso text-cream">
        <Image src="/img/site/copper-texture.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-20" />
        <div className="mx-auto grid max-w-[1600px] gap-12 px-5 py-28 md:px-10 lg:grid-cols-12 lg:px-16">
          <div className="lg:col-span-5">
            <h2 className="display text-[clamp(2.5rem,4.6vw,4.25rem)]">One supplier for the whole bar</h2>
            <p className="mt-5 max-w-[44ch] text-lg leading-relaxed text-cream/90">
              Become a stockist or request a quote. New trade accounts receive a free cupping sample pack.
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <TradeForm />
          </div>
        </div>
      </section>
    </>
  );
}
