"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { forwardRef } from "react";
import { useTransition } from "@/components/providers/transition";

type Props = React.ComponentPropsWithoutRef<typeof Link> & { href: string };

/** Semua navigasi internal lewat komponen ini supaya urutan transisi terjaga. */
export const TransitionLink = forwardRef<HTMLAnchorElement, Props>(
  function TransitionLink({ href, onClick, ...rest }, ref) {
    const { navigate } = useTransition();
    const pathname = usePathname();

    return (
      <Link
        {...rest}
        ref={ref}
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        onClick={(e) => {
          onClick?.(e);
          if (e.defaultPrevented) return;
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          if (href.startsWith("http") || href.startsWith("#")) return;
          e.preventDefault();
          navigate(href);
        }}
      />
    );
  }
);
