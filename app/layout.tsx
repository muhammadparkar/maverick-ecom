import type { Metadata } from "next";
import { Saira_Condensed, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider, CartDrawer, RevealObserver, HeaderOverHero } from "./client";
import { Header, Footer } from "./components";

// Saira Condensed for the brand moments (hero wordmark, buttons); IBM Plex Sans for everything people read.
const saira = Saira_Condensed({ variable: "--font-saira", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const plex = IBM_Plex_Sans({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Maverick Trading: wholesale coffee, machines and Turkish spice", template: "%s · Maverick Trading" },
  description:
    "Wholesale coffee beans, espresso machines and Turkish spice mixes since 1998. Roasted small-batch in London for cafés, roasters and retailers nationwide.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${saira.variable} ${plex.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: lets reveal CSS hide below-fold content only when JS is running */}
        {/* Before first paint: "js" lets reveal CSS hide below-fold content; "seen" skips the landing loader after the first page of a visit */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('mv-seen'))d.classList.add('seen');else sessionStorage.setItem('mv-seen','1')}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-dvh flex flex-col">
        {/* Landing loader: pure CSS, lifts away by itself (no JS needed to remove it) */}
        <div className="loader" aria-hidden>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element -- must paint before hydration, no layout shift concerns in a fixed overlay */}
            <img src="/maverick-logo-ink.png" alt="" width={908} height={275} className="loader-logo" fetchPriority="high" />
            <div className="loader-bar">
              <span />
            </div>
          </div>
        </div>
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <RevealObserver />
          <HeaderOverHero />
        </CartProvider>
      </body>
    </html>
  );
}
