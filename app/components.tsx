import Link from "next/link";
import Image from "next/image";
import { CartButton, Newsletter, MobileMenu } from "./client";
import { COMPANY } from "@/lib/products";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-espresso text-cream">
      <nav className="mx-auto flex h-[4.5rem] max-w-[1600px] items-center gap-6 px-5 md:px-10 lg:gap-8 lg:px-[40px]" aria-label="Main">
        <Link href="/" aria-label="Maverick Trading home" className="shrink-0">
          <Image src="/maverick-logo.png" alt="Maverick Trading" width={908} height={275} sizes="146px" loading="eager" className="h-10 w-auto lg:h-11" />
        </Link>
        <ul className="hidden items-center gap-6 text-[16px] text-cream/75 xl:flex">
          <li><Link href="/shop?cat=coffee" className="transition hover:text-white">Coffee</Link></li>
          <li><Link href="/shop?cat=machines" className="transition hover:text-white">Machines</Link></li>
          <li><Link href="/shop?cat=spices" className="transition hover:text-white">Spice</Link></li>
          <li><Link href="/#trade" className="transition hover:text-white">Trade accounts</Link></li>
          <li><Link href="/#story" className="transition hover:text-white">About</Link></li>
        </ul>

        {/* Plain GET form: search works without JavaScript and lands on the filtered shop */}
        <form action="/shop" role="search" className="ml-auto hidden max-w-xs flex-1 md:block">
          <label htmlFor="header-q" className="sr-only">
            Search products
          </label>
          <div className="flex h-10 items-center rounded-[var(--radius-ctl)] bg-cream/10 focus-within:bg-cream/15">
            <svg viewBox="0 0 20 20" className="ml-3 size-4 shrink-0 text-cream/75" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <circle cx="8.5" cy="8.5" r="6" />
              <path d="M13 13l5 5" strokeLinecap="round" />
            </svg>
            <input id="header-q" name="q" type="search" placeholder="Search products or SKU" className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-[16px] text-cream outline-none placeholder:text-cream/50" />
          </div>
        </form>

        <div className="ml-auto flex items-center gap-4 text-[16px] md:ml-0 lg:gap-5">
          <Link href="/shop#search" aria-label="Search products" className="text-cream/75 hover:text-white md:hidden">
            <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <circle cx="8.5" cy="8.5" r="6" />
              <path d="M13 13l5 5" strokeLinecap="round" />
            </svg>
          </Link>
          <a href={COMPANY.phoneHref} className="hidden whitespace-nowrap text-cream/75 hover:text-white 2xl:block">
            {COMPANY.phone}
          </a>
          <Link href="/#trade" className="hidden whitespace-nowrap rounded-[var(--radius-ctl)] bg-copper px-4 py-2 text-[14px] font-semibold text-ink transition hover:bg-copper-light lg:block">
            Apply for trade account
          </Link>
          <CartButton />
          <MobileMenu />
        </div>
      </nav>
    </header>
  );
}

const CREDITS = [
  ["Espresso making on Faema espresso machine in Brno", "Frettie", "CC BY-SA 3.0"],
  ["Espresso-roasted coffee beans", "unknown author", "CC BY-SA 3.0"],
  ["Roasted coffee beans on the surface 01 and 02", "A S M Jobaer", "CC BY-SA 4.0"],
  ["Roasted coffee beans", "MarkSweep", "public domain"],
];

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Shop", [["Espresso blends", "/shop?sub=espresso"], ["Single origin", "/shop?sub=single-origin"], ["Espresso machines", "/shop?sub=machines"], ["Grinders", "/shop?sub=grinders"], ["Turkish spice", "/shop?sub=spice"]]],
    ["Trade", [["Apply for a trade account", "/#trade"], ["Price breaks", "/#trade"], ["Machines and service", "/#machines"], ["Delivery and minimums", "/#process"], ["Trade questions", "/#trade"]]],
    ["Contact", [[COMPANY.phone, COMPANY.phoneHref], [COMPANY.email, `mailto:${COMPANY.email}`], [COMPANY.hours, COMPANY.phoneHref]]],
  ];
  return (
    <footer className="bg-espresso text-cream">
      <div className="mx-auto max-w-[1600px] px-5 pt-14 md:px-10 lg:px-[40px]">
        <div className="grid gap-10 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Image src="/maverick-logo.png" alt="Maverick Trading" width={908} height={275} sizes="200px" className="h-auto w-full max-w-[200px]" />
            <p className="mt-5 text-[16px] text-cream/75">Wholesale coffee, machines and Turkish spice for UK hospitality since 1998.</p>
            <p className="mt-3 text-[16px] text-cream/75">{COMPANY.address}</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-6">
            {cols.map(([title, links]) => (
              <div key={title}>
                <h3 className="text-[14px] font-semibold text-cream">{title}</h3>
                <ul className="mt-3 space-y-2 text-[16px] text-cream/75">
                  {links.map(([t, h]) => (
                    <li key={t}>
                      <a href={h} className="transition hover:text-white">{t}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="lg:col-span-3">
            <h3 className="text-[14px] font-semibold text-cream">Monthly trade price list</h3>
            <p className="mt-2 text-[16px] text-cream/75">New lots, machine stock and spice prices on the first of each month.</p>
            <div className="mt-4">
              <Newsletter />
            </div>
          </div>
        </div>
        <div className="grid gap-3 border-t border-cream/15 py-6 text-[14px] text-cream/75 md:grid-cols-2">
          <div className="space-y-1">
            <p>© 2026 Maverick Trading. Trade customers only. All prices exclude VAT.</p>
            {/* TODO(client): add "Registered in England and Wales, company no. … · VAT reg. no. …" once supplied */}
            <p>Payment by bank transfer, card, or 30-day invoice for approved accounts.</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 md:justify-end">
            <Link href="/#trade" className="hover:text-cream">Terms of trade</Link>
            <Link href="/#trade" className="hover:text-cream">Delivery and returns</Link>
            <Link href="/#trade" className="hover:text-cream">Privacy</Link>
            <details>
              <summary className="cursor-pointer hover:text-cream">Photo credits</summary>
              <ul className="mt-2 space-y-1">
                {CREDITS.map(([t, by, lic]) => (
                  <li key={t}>
                    “{t}” by {by}, {lic}, via Wikimedia Commons
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>
      </div>
    </footer>
  );
}
