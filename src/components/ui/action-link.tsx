"use client";

import { TransitionLink } from "@/components/ui/transition-link";
import { cn } from "@/lib/cn";

type Variant = "solid" | "outline" | "quiet";

const VARIANTS: Record<Variant, string> = {
  solid:
    "inline-flex items-center justify-center gap-2 bg-ink px-5 py-3 text-ink-inverse transition-colors hover:bg-accent-hover",
  outline:
    "inline-flex items-center justify-center gap-2 border border-ink px-5 py-3 text-ink transition-colors hover:bg-accent-soft",
  quiet:
    "group inline-flex items-center gap-2 text-accent-ink underline-offset-4 transition-colors hover:text-ink",
};

export function ActionLink({
  href,
  children,
  variant = "quiet",
  className,
  withArrow = true,
}: {
  href: string;
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
  withArrow?: boolean;
}) {
  return (
    <TransitionLink
      href={href}
      className={cn(
        "cursor-pointer text-sm font-medium tracking-tight",
        VARIANTS[variant],
        className
      )}
    >
      {children}
      {withArrow && (
        <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" aria-hidden="true">
          <path
            d="M2 8h11M9 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </TransitionLink>
  );
}
