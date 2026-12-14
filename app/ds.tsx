// Maverick design system: the shared building blocks every page uses.
// Tokens (colour, type scale, radius, container, section rhythm) live in globals.css; these are the components on top.
import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "accent" | "secondary" | "inverse" | "ghost-inverse";
type Size = "sm" | "md" | "lg";

const BASE = "btn shrink-0 items-center justify-center gap-2 whitespace-nowrap transition-colors";
const SIZES: Record<Size, string> = {
  sm: "h-10 px-5 text-[15px]",
  md: "h-11 px-6",
  lg: "h-[54px] px-9",
};
const VARIANTS: Record<Variant, string> = {
  primary: "bg-ink text-cream hover:bg-roast", // the default action on light ground
  accent: "bg-copper text-ink hover:bg-copper-light", // one per screen: the action that matters most
  secondary: "text-ink ring-1 ring-inset ring-ink/20 hover:ring-ink", // the second action beside a primary
  inverse: "bg-cream text-ink hover:bg-white", // primary on dark ground
  "ghost-inverse": "text-cream ring-1 ring-inset ring-cream/35 hover:bg-cream/10 hover:ring-cream/70", // secondary on dark ground
};

/** Class string for a button, for use on <button> or <Link>. */
export const btn = (variant: Variant = "primary", size: Size = "md", extra = "") =>
  // display comes from `extra` when the caller hides it at some widths ("hidden sm:inline-flex"); otherwise inline-flex
  `${BASE} ${/\bhidden\b/.test(extra) ? "" : "inline-flex"} ${SIZES[size]} ${VARIANTS[variant]} ${extra}`;

export function ButtonLink({
  href,
  variant,
  size,
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={btn(variant, size, className)}>
      {children}
    </Link>
  );
}

/** Every section opens the same way: title, one line of intro, optional action on the right (or under it when centred). */
export function SectionHeader({
  title,
  intro,
  action,
  align = "left",
  id,
  invert = false,
}: {
  title: string;
  intro?: string;
  action?: { href: string; label: string };
  align?: "left" | "center";
  id?: string;
  invert?: boolean;
}) {
  const centred = align === "center";
  return (
    <div className={`flex flex-col gap-5 ${centred ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"}`}>
      <div className={centred ? "max-w-[44rem]" : "max-w-[46rem]"}>
        <h2 id={id} className="display text-h2">
          {title}
        </h2>
        {intro && <p className={`mt-4 text-body ${invert ? "text-cream/75" : "text-muted"}`}>{intro}</p>}
      </div>
      {action && (
        <ButtonLink href={action.href} variant={invert ? "inverse" : "primary"} size="md" className={centred ? "" : "hidden sm:inline-flex"}>
          {action.label} <span aria-hidden>→</span>
        </ButtonLink>
      )}
    </div>
  );
}


/** One roasted coffee bean, drawn: shaded body, centre crease with a lit edge, soft contact shadow. */
