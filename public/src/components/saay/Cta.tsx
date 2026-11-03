import { Link } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";

type Variant = "solid" | "leaf" | "outline" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 ease-out active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variants: Record<Variant, string> = {
  solid:
    "bg-primary text-primary-foreground shadow-[0_8px_20px_-12px_var(--pine-deep)] hover:-translate-y-0.5 hover:bg-pine-deep",
  leaf: "bg-leaf text-accent-foreground shadow-[0_8px_20px_-12px_var(--pine-deep)] hover:-translate-y-0.5 hover:bg-leaf-soft",
  outline:
    "border border-primary/35 text-primary hover:border-primary hover:bg-primary/5 hover:-translate-y-0.5",
  ghost: "text-primary hover:text-pine-deep underline-offset-4 hover:underline px-2",
};

type CtaProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

export function CtaLink({
  variant = "solid",
  className = "",
  children,
  ...props
}: CtaProps & Omit<ComponentProps<typeof Link>, "search"> & { search?: Record<string, unknown> }) {
  return (
    <Link className={`${base} ${variants[variant]} ${className}`} {...(props as unknown as ComponentProps<typeof Link>)}>
      {children}
    </Link>
  );
}

export function CtaButton({
  variant = "solid",
  className = "",
  children,
  ...props
}: CtaProps & ComponentProps<"button">) {
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function CtaAnchor({
  variant = "solid",
  className = "",
  children,
  ...props
}: CtaProps & ComponentProps<"a">) {
  return (
    <a className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </a>
  );
}
