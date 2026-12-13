import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopGrid } from "../client";

export const metadata: Metadata = { title: "Shop wholesale" };

async function FilteredGrid({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const q = await searchParams;
  const cat = typeof q.cat === "string" ? q.cat : undefined;
  // key remounts the grid when header links change the category on this page
  return <ShopGrid key={cat ?? "all"} initialCat={cat} />;
}

export default function Shop({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-28 pt-14 md:px-10 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-8">
        <h1 className="display text-[clamp(2.75rem,5vw,4.5rem)]">Shop wholesale</h1>
        <p className="max-w-md">
          Coffee, machines and Turkish spice at trade prices, excluding VAT. Volume pricing for approved
          trade accounts.
        </p>
      </div>
      <Suspense fallback={<ShopGrid />}>
        <FilteredGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
