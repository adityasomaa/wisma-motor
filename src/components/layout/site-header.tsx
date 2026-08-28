"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CLIENT } from "@/config/client.config";
import { NAV } from "@/lib/nav";
import { TransitionLink } from "@/components/ui/transition-link";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { useBodyScrollLock, useHoldOverlayLock } from "@/components/providers/overlay-lock";
import { cn } from "@/lib/cn";

export function SiteHeader() {
  const pathname = usePathname();
  /* Menu dianggap terbuka hanya untuk halaman tempat ia dibuka. Begitu pindah
     halaman, nilainya tidak cocok lagi dan menu tertutup sendiri, tanpa perlu
     efek tambahan. */
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;
  const setOpen = useCallback(
    (next: boolean | ((v: boolean) => boolean)) => {
      setOpenedOn((current) => {
        const isOpen = current === pathname;
        const wanted = typeof next === "function" ? next(isOpen) : next;
        return wanted ? pathname : null;
      });
    },
    [pathname]
  );

  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useHoldOverlayLock(open);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <header className="sticky top-0 z-(--z-header) border-b border-rule bg-ground/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-5 md:h-[4.5rem] md:px-8 lg:px-10">
        <TransitionLink
          href="/"
          className="flex items-center gap-2.5 text-[0.95rem] font-medium tracking-tight"
        >
          <Mark />
          <span>{CLIENT.name}</span>
        </TransitionLink>

        <nav aria-label="Menu utama" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    className={cn(
                      "relative py-1 text-sm transition-colors",
                      active ? "text-ink" : "text-ink-muted hover:text-ink"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute -bottom-0.5 left-0 h-px w-full origin-left bg-accent-ink transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </TransitionLink>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden lg:block">
          <WhatsAppLink label="Chat WhatsApp" variant="outline" className="px-4 py-2.5" />
        </div>

        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className="-mr-2 flex size-11 cursor-pointer items-center justify-center lg:hidden"
        >
          <span className="flex w-6 flex-col gap-[5px]">
            <span
              className={cn(
                "block h-px w-full bg-ink transition-transform duration-300",
                open && "translate-y-[6px] rotate-45"
              )}
            />
            <span
              className={cn(
                "block h-px w-full bg-ink transition-opacity duration-200",
                open && "opacity-0"
              )}
            />
            <span
              className={cn(
                "block h-px w-full bg-ink transition-transform duration-300",
                open && "-translate-y-[6px] -rotate-45"
              )}
            />
          </span>
        </button>
      </div>

      {/* Menu mobile */}
      <div
        id="mobile-menu"
        ref={panelRef}
        data-open={open}
        className={cn(
          "fixed inset-x-0 top-16 bottom-0 z-(--z-mobile-menu) flex flex-col border-t border-rule bg-ground transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden",
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-2 opacity-0"
        )}
        aria-hidden={!open}
      >
        <nav aria-label="Menu utama mobile" className="flex-1 overflow-y-auto px-5 py-6">
          <ul className="flex flex-col">
            {NAV.map((item, i) => (
              <li key={item.href} className="border-b border-rule">
                <TransitionLink
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  className="flex items-baseline gap-4 py-4"
                >
                  <span className="eyebrow tabular">{String(i + 1).padStart(2, "0")}</span>
                  <span
                    className={cn(
                      "text-xl tracking-tight",
                      pathname === item.href ? "text-ink" : "text-ink-muted"
                    )}
                  >
                    {item.label}
                  </span>
                </TransitionLink>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-col gap-3">
            <WhatsAppLink label="Chat WhatsApp" variant="outline" />
          </div>
        </nav>
      </div>
    </header>
  );
}

function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="size-6 shrink-0" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="13" stroke="var(--accent-ink)" strokeWidth="1.6" />
      {/* Koordinat dibulatkan supaya hasilnya identik di server dan browser. */}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        const r = (v: number) => Math.round(v * 1000) / 1000;
        return (
          <line
            key={i}
            x1={r(16 + 9 * Math.cos(a))}
            y1={r(16 + 9 * Math.sin(a))}
            x2={r(16 + 12 * Math.cos(a))}
            y2={r(16 + 12 * Math.sin(a))}
            stroke="var(--rule-strong)"
            strokeWidth="1.4"
          />
        );
      })}
      <circle cx="16" cy="16" r="3.4" fill="var(--accent-ink)" />
    </svg>
  );
}
