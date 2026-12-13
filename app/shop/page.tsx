import { Suspense } from "react";
import type { Metadata } from "next";
import { ShopGrid } from "../client";

export const metadata: Metadata = { title: "Shop wholesale" };

async function FilteredGrid({ searchParams }: { searchParams: PageProps<"/shop">["searchParams"] }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);
  const cat = one(sp.cat);
  const sub = one(sp.sub);
  const q = one(sp.q);
  // key remounts the grid when header links or the search box change the query on this page
  return <ShopGrid key={`${cat}-${sub}-${q}`} initialCat={cat} initialSub={sub} initialQ={q} />;
}

export default function Shop({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="mx-auto max-w-[1600px] px-5 pb-20 pt-8 md:px-10 lg:px-[40px]">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[clamp(1.75rem,2.6vw,2.4rem)] font-semibold tracking-tight">Shop wholesale</h1>
          <p className="mt-1 text-muted">Coffee, machines and Turkish spice. Prices exclude VAT; price breaks apply automatically.</p>
        </div>
      </div>
      <Suspense fallback={<ShopGrid />}>
        <FilteredGrid searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
