import type { Metadata } from "next";
import { Saira_Condensed, Montserrat } from "next/font/google";
import "./globals.css";
import { CartProvider, CartDrawer } from "./client";
import { Header, Footer } from "./components";

// Saira Condensed echoes the heavy condensed MAVERICK wordmark; Montserrat matches "TRADING".
const saira = Saira_Condensed({ variable: "--font-saira", subsets: ["latin"], weight: ["500", "600", "700", "800"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Maverick Trading: wholesale coffee, machines and Turkish spice", template: "%s · Maverick Trading" },
  description:
    "Wholesale coffee beans, espresso machines and Turkish spice mixes since 1998. Roasted small-batch in London for cafés, roasters and retailers nationwide.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${saira.variable} ${montserrat.variable}`}>
      <body className="min-h-dvh flex flex-col">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
