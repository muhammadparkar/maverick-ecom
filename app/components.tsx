import Link from "next/link";
import Image from "next/image";
import { CartButton, Newsletter, MobileMenu } from "./client";
import { COMPANY } from "@/lib/products";

export function Header() {
  return (
    <>
      <header className="sticky top-0 z-40 bg-espresso text-cream">
        <nav className="mx-auto flex h-[4.5rem] max-w-[1600px] items-center gap-10 px-5 md:px-10 lg:px-16" aria-label="Main">
          <Link href="/" aria-label="Maverick Trading home" className="shrink-0">
            <Image src="/maverick-logo.png" alt="Maverick Trading" width={908} height={275} sizes="146px" loading="eager" className="h-11 w-auto" />
          </Link>
          <ul className="hidden items-center gap-8 text-[15px] text-cream/85 lg:flex">
            <li><Link href="/shop?cat=coffee" className="transition hover:text-white">Coffee</Link></li>
            <li><Link href="/shop?cat=machines" className="transition hover:text-white">Machines</Link></li>
            <li><Link href="/shop?cat=spices" className="transition hover:text-white">Spice</Link></li>
            <li><Link href="/#process" className="transition hover:text-white">Process</Link></li>
            <li><Link href="/#story" className="transition hover:text-white">Our story</Link></li>
          </ul>
          <div className="ml-auto flex items-center gap-4 text-[15px] sm:gap-6">
            <Link href="/shop#search" aria-label="Search products" className="flex items-center gap-2 text-cream/85 transition hover:text-white">
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                <circle cx="8.5" cy="8.5" r="6" />
                <path d="M13 13l5 5" strokeLinecap="round" />
              </svg>
              <span className="hidden sm:inline">Search</span>
            </Link>
            <Link href="/#quote" className="btn hidden bg-copper px-5 py-2.5 text-ink transition hover:bg-copper-light md:block">
              Request a quote
            </Link>
            <CartButton />
            <MobileMenu />
          </div>
        </nav>
      </header>
    </>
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
    ["Range", [["Coffee beans", "/shop?cat=coffee"], ["Machines", "/shop?cat=machines"], ["Turkish spice", "/shop?cat=spices"], ["Process", "/#process"], ["Request a quote", "/#quote"]]],
    ["Trade desk", [[COMPANY.phone, COMPANY.phoneHref], [COMPANY.email, `mailto:${COMPANY.email}`], [COMPANY.hours, "/#quote"]]],
  ];
  return (
    <footer className="beans bg-espresso text-cream">
      <div className="mx-auto max-w-[1600px] px-5 pt-20 md:px-10 lg:px-16">
        <div className="grid gap-14 pb-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Image src="/maverick-logo.png" alt="Maverick Trading" width={908} height={275} sizes="320px" className="h-auto w-full max-w-[320px]" />
            <p className="mt-6 max-w-sm text-cream/85">Maverick Engineered. Coffee, machines and Turkish spice for the trade since 1998.</p>
            <p className="mt-4 text-cream/85">{COMPANY.address}</p>
          </div>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:col-span-4 lg:col-start-6">
            {cols.map(([title, links]) => (
              <div key={title}>
                <h3 className="display text-xl text-copper">{title}</h3>
                <ul className="mt-4 space-y-3 text-cream/85">
                  {links.map(([t, h]) => (
                    <li key={t}>
                      <a href={h} className="transition hover:text-white">{t}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="lg:col-span-3 lg:col-start-10">
            <h3 className="display text-xl text-copper">Monthly trade price list</h3>
            <p className="mt-3 text-cream/85">New lots, machine stock and spice prices on the first of each month.</p>
            <div className="mt-5">
              <Newsletter />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-3 py-8 text-[14px] text-cream/70 md:flex-row md:justify-between">
          <p>© 2026 Maverick Trading. Wholesale only. Prices exclude VAT.</p>
          <details className="md:text-right">
            <summary className="cursor-pointer hover:text-cream">Photo credits</summary>
            <ul className="mt-3 space-y-1">
              {CREDITS.map(([t, by, lic]) => (
                <li key={t}>
                  “{t}” by {by}, {lic}, via Wikimedia Commons
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </footer>
  );
}
