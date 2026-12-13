"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart, LineItems, DeliveryProgress, lineUnit } from "../client";
import { gbp, FREE_DELIVERY, getProduct } from "@/lib/products";

const field = "h-12 w-full rounded-[var(--radius-ctl)] bg-surface px-4 outline-none focus:ring-2 focus:ring-copper";

export default function Checkout() {
  const { lines, subtotal, clear, loaded } = useCart();
  // UK VAT: coffee beans and spice are zero-rated food; machines are standard-rated at 20%.
  const vatable = lines.reduce((s, l) => s + (getProduct(l.slug)?.category === "machines" ? lineUnit(l) * l.qty : 0), 0);
  const [order, setOrder] = useState<{ id: string; total: number; email: string; pay: string } | null>(null);
  const delivery = subtotal >= FREE_DELIVERY || subtotal === 0 ? 0 : 12;
  const tax = Math.round(vatable * 0.2 * 100) / 100;
  const total = subtotal + delivery + tax;

  if (order)
    return (
      <div className="mx-auto max-w-xl px-5 py-28">
        <p className="text-muted">Order {order.id}</p>
        <h1 className="display mt-3 text-6xl">Order placed</h1>
        <p className="mt-6 text-lg leading-relaxed">
          A confirmation and pro-forma invoice for {gbp(order.total)} have been sent to <strong>{order.email}</strong>. Payment by{" "}
          {order.pay.toLowerCase()}. Coffee joins the next roast; machines are scheduled for installation by your account manager.
        </p>
        <Link href="/shop" className="btn mt-10 inline-block bg-ink px-8 py-4 text-cream hover:bg-roast">
          Continue shopping
        </Link>
      </div>
    );

  if (!loaded) return <div className="min-h-[60vh]" />;

  if (lines.length === 0)
    return (
      <div className="mx-auto max-w-xl px-5 py-28 text-center">
        <h1 className="display text-5xl">Your order is empty</h1>
        <p className="mt-4 text-muted">Add products to your order and return here to check out.</p>
        <Link href="/shop" className="btn mt-8 inline-block bg-ink px-8 py-4 text-cream hover:bg-roast">
          Shop wholesale
        </Link>
      </div>
    );

  return (
    <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-14 md:px-10 lg:grid-cols-[1.2fr_1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          // ponytail: no payment or ERP backend; the order is confirmed client-side. Wire invoicing/payments here before launch.
          setOrder({ id: "MT-" + Date.now().toString().slice(-6), total, email: String(f.get("email")), pay: String(f.get("pay")) });
          clear();
          window.scrollTo({ top: 0 });
        }}
        className="space-y-10"
      >
        <h1 className="display text-5xl">Checkout</h1>
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-3 font-semibold">Business</legend>
          <input name="business" required placeholder="Business name" autoComplete="organization" className={`${field} sm:col-span-2`} />
          <input name="vat" placeholder="VAT number (optional)" className={field} />
          <input name="po" placeholder="PO number (optional)" className={field} />
        </fieldset>
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-3 font-semibold">Contact</legend>
          <input name="email" type="email" required placeholder="Email" autoComplete="email" className={field} />
          <input name="phone" type="tel" required placeholder="Phone" autoComplete="tel" className={field} />
        </fieldset>
        <fieldset className="grid grid-cols-2 gap-3">
          <legend className="mb-3 font-semibold">Delivery address</legend>
          <input required placeholder="Address" autoComplete="street-address" className={`${field} col-span-2`} />
          <input required placeholder="City" autoComplete="address-level2" className={field} />
          <input required placeholder="Postcode" autoComplete="postal-code" pattern="[A-Za-z]{1,2}[0-9][0-9A-Za-z]? ?[0-9][A-Za-z]{2}" title="UK postcode" className={field} />
        </fieldset>
        <fieldset>
          <legend className="mb-3 font-semibold">Payment</legend>
          <div className="space-y-2">
            {["Bank transfer (BACS)", "Card on invoice", "30-day invoice (approved trade accounts)"].map((m, i) => (
              <label key={m} className="flex cursor-pointer items-center gap-3 rounded-[var(--radius-ctl)] bg-surface px-4 py-4 has-[:checked]:bg-ink has-[:checked]:text-cream">
                <input type="radio" name="pay" value={m} defaultChecked={i === 0} className="accent-copper" />
                {m}
              </label>
            ))}
          </div>
        </fieldset>
        <button className="btn h-14 w-full bg-ink text-cream transition hover:bg-roast">Place order · {gbp(total)}</button>
      </form>

      <aside className="h-fit rounded-[calc(var(--radius-ctl)+0.75rem+1.75rem)] bg-surface p-7 lg:sticky lg:top-24">
        <h2 className="display text-3xl">Order summary</h2>
        <div className="mt-4">
          <DeliveryProgress subtotal={subtotal} />
        </div>
        <div className="mt-5">
          <LineItems compact />
        </div>
        <dl className="mt-5 space-y-2 rounded-[calc(var(--radius-ctl)+0.75rem)] bg-paper p-4 tabular-nums">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{gbp(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Delivery</dt><dd>{delivery ? gbp(delivery) : "Free"}</dd></div>
          <div className="flex justify-between"><dt>VAT</dt><dd>{gbp(tax)}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd>{gbp(total)}</dd></div>
        </dl>
      </aside>
    </div>
  );
}
