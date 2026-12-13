import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, getProduct, SUBS, COMPANY } from "@/lib/products";
import { Price, StockBadge } from "../../ui";
import { BuyBox, GalleryCard } from "../../client";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return p ? { title: `${p.name} (${p.sku})`, description: p.blurb } : {};
}

const DELIVERY: Record<string, string> = {
  coffee: "Roasted to order in London and dispatched within 48 hours. Mainland UK delivery the next working day. Minimum 5 kg per blend; trade pricing from 25 kg.",
  spices: "Packed to order and dispatched within 48 hours. Trade pricing from 12 packs.",
  machines: "Delivered, installed and calibrated by our engineers, with a first service included. Volume pricing for multi-site rollouts.",
};

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const related = products
    .filter((x) => x.slug !== p.slug && x.sub === p.sub)
    .concat(products.filter((x) => x.slug !== p.slug && x.sub !== p.sub && x.category === p.category))
    .slice(0, 4);
  const specs: [string, string][] = [
    ["SKU", p.sku],
    ["Origin", p.origin],
    ...(p.process ? [["Process", p.process] as [string, string]] : []),
    ...(p.roast ? [["Roast", p.roast] as [string, string]] : []),
    ...(p.notes ? [["Tasting notes", p.notes.join(", ")] as [string, string]] : []),
    ...(p.use ? [["Use", p.use] as [string, string]] : []),
    ...(p.blend ? [["Ingredients", p.blend.join(", ")] as [string, string]] : []),
    ...(p.specs ?? []),
  ];
  const docs =
    p.category === "spices"
      ? ["Product specification", "Allergen information", "Certificate of analysis"]
      : p.category === "machines"
        ? ["Technical specification", "Installation requirements"]
        : ["Product specification"];

  return (
    <>
      <div className="mx-auto max-w-[1600px] px-5 pt-6 md:px-10 lg:px-[40px]">
        <nav className="text-[14px] text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-ink">Shop</Link> /{" "}
          <Link href={`/shop?sub=${p.sub}`} className="hover:text-ink">{SUBS[p.sub].name}</Link> / <span className="text-ink">{p.name}</span>
        </nav>
      </div>

      <section className="mx-auto grid max-w-[1600px] gap-8 px-5 pb-16 pt-5 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-[40px]">
        <div className="lg:col-span-6 lg:self-start">
          <div className="relative aspect-square overflow-hidden border border-line bg-surface sm:aspect-[4/3]">
            <Image src={p.image} alt={p.imageAlt} fill preload fetchPriority="high" sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
        </div>

        <div className="lg:col-span-6">
          <p className="text-[14px] tabular-nums text-muted">SKU {p.sku}</p>
          <h1 className="mt-1 text-[clamp(1.75rem,2.6vw,2.4rem)] font-semibold leading-tight tracking-tight">{p.name}</h1>
          <p className="mt-1 text-muted">{p.origin}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Price p={p} className="text-xl" />
            <StockBadge p={p} withLead />
          </div>
          <p className="mt-5 max-w-[60ch] leading-relaxed">{p.blurb}</p>

          <div className="mt-8 border border-line bg-paper p-5 lg:p-6">
            <BuyBox p={p} />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper">
        <div className="mx-auto grid max-w-[1600px] gap-10 px-5 py-12 md:px-10 lg:grid-cols-12 lg:px-[40px]">
          <div className="lg:col-span-6">
            <h2 className="mb-3 text-lg font-semibold">Specification</h2>
            <table className="w-full border border-line text-left text-[16px]">
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k} className="border-b border-line align-top last:border-b-0" /* taste-skill-ignore: real table */>
                    <th scope="row" className="w-40 border-r border-line bg-surface px-4 py-3 font-medium text-muted">{k}</th>
                    <td className="px-4 py-3">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-8 lg:col-span-5 lg:col-start-8">
            <div>
              <h2 className="mb-3 text-lg font-semibold">Delivery and minimums</h2>
              <p className="text-muted">{DELIVERY[p.category]}</p>
            </div>
            <div>
              <h2 className="mb-3 text-lg font-semibold">Documents</h2>
              <ul className="divide-y divide-line border border-line">
                {docs.map((d) => (
                  <li key={d}>
                    {/* ponytail: documents are requested by email until the PDFs exist; swap href for the file when available */}
                    <a
                      href={`mailto:${COMPANY.email}?subject=${encodeURIComponent(`${d}: ${p.name} (${p.sku})`)}`}
                      className="flex items-center justify-between px-4 py-3 text-[16px] transition-colors hover:bg-surface"
                    >
                      {d}
                      <span className="text-[14px] text-muted">Request PDF</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1600px] px-5 py-14 md:px-10 lg:px-[40px]">
          <h2 className="text-[clamp(1.4rem,2vw,1.8rem)] font-semibold tracking-tight">Related products</h2>
          <div data-stagger className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((r) => (
              <GalleryCard key={r.slug} p={r} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
