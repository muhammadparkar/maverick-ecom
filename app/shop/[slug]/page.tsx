import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, getProduct, CATEGORIES } from "@/lib/products";
import { ProductCard, RoastScale, Price } from "../../ui";
import { BuyBox } from "../../client";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: p.name, description: p.blurb } : {};
}

const DELIVERY: Record<string, string> = {
  coffee: "Roasted to order in London and dispatched within 48 hours. Mainland UK delivery the next working day. Minimum 5 kg per blend; trade pricing from 25 kg.",
  spices: "Packed to order and dispatched within 48 hours. Trade orders start at 12 units.",
  machines: "Delivered, installed and calibrated by our engineers, with a first service included. Volume pricing for multi-site rollouts.",
};

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const related = products.filter((x) => x.slug !== p.slug && x.category === p.category).slice(0, 4);
  const facts: [string, string][] = [
    ["Origin", p.origin],
    ...(p.process ? [["Process", p.process] as [string, string]] : []),
    ...(p.use ? [["Use", p.use] as [string, string]] : []),
    ...(p.blend ? [["In the blend", p.blend.join(", ")] as [string, string]] : []),
    ...(p.specs ?? []),
  ];

  return (
    <>
      <div className="mx-auto max-w-[1600px] px-5 pt-6 md:px-10 lg:px-16">
        <nav className="text-[15px] text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-ink">Shop</Link> /{" "}
          <Link href={`/shop?cat=${p.category}`} className="hover:text-ink">{CATEGORIES[p.category].name}</Link> /{" "}
          <span className="text-ink">{p.name}</span>
        </nav>
      </div>

      <section className="mx-auto grid max-w-[1600px] gap-6 px-5 pb-24 pt-4 sm:gap-10 sm:pt-6 md:px-10 lg:grid-cols-12 lg:gap-16 lg:px-16">
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius-media)] bg-roast sm:aspect-[4/5] lg:col-span-7 lg:self-start">
          <Image src={p.image} alt={p.imageAlt} fill preload fetchPriority="high" sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          {p.tag && <span className="absolute left-[10px] top-[10px] rounded-[var(--radius-tag)] bg-copper px-3 py-1.5 font-semibold text-ink">{p.tag}</span>}
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <h1 className="display text-[clamp(2.25rem,4vw,3.75rem)]">{p.name}</h1>
          <p className="mt-1.5 text-[17px] text-muted sm:mt-2 sm:text-lg">{p.origin}</p>
          {p.notes && <p className="mt-3 text-lg italic sm:text-xl">{p.notes.join(", ")}</p>}
          {p.roast && <RoastScale roast={p.roast} label className="mt-4" />}
          <p className="mt-5 flex items-baseline gap-2 sm:mt-6">
            <Price p={p} className="text-[1.75rem] sm:text-3xl" />
            <span className="text-[15px] text-muted">ex. VAT</span>
          </p>
          <p className="mt-5 text-[17px] leading-relaxed sm:mt-6 sm:text-lg">{p.blurb}</p>

          <div className="mt-7 sm:mt-8">
            <BuyBox p={p} />
          </div>

          <dl className="mt-8 grid grid-cols-[7rem_1fr] gap-x-3 gap-y-3 rounded-[var(--radius-media)] bg-surface p-5 sm:mt-10 sm:grid-cols-[8rem_1fr] sm:p-6">
            {facts.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-muted">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-2 space-y-2">
            <details className="group rounded-[var(--radius-media)] bg-surface px-6 py-5">
              <summary className="flex cursor-pointer list-none justify-between font-semibold">
                Delivery and minimums <span className="transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 leading-relaxed">{DELIVERY[p.category]}</p>
            </details>
            <details className="group rounded-[var(--radius-media)] bg-surface px-6 py-5">
              <summary className="flex cursor-pointer list-none justify-between font-semibold">
                Trade accounts <span className="transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-3 leading-relaxed">
                New trade accounts receive a free cupping sample pack and volume pricing.{" "}
                <Link href="/#quote" className="underline underline-offset-2">Open an account</Link>.
              </p>
            </details>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="beans bg-espresso text-cream">
          <div className="mx-auto max-w-[1600px] px-5 py-24 md:px-10 lg:px-16">
            <h2 className="display text-[clamp(2rem,3.4vw,3rem)]">More {CATEGORIES[p.category].name.toLowerCase()}</h2>
            <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-5 lg:grid-cols-4">
              {related.map((r) => (
                <ProductCard key={r.slug} p={r} dark />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
