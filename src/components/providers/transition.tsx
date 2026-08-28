"use client";

/* =============================================================================
   LOADER + TRANSISI HALAMAN
   -----------------------------------------------------------------------------
   Ada dua loader:
     1. Loader pembuka  : saat pertama kali situs dibuka, dan saat berpindah
                          ke halaman Home.
     2. Tirai transisi  : saat berpindah ke halaman lain.

   Urutannya selalu: halaman menutup -> konten berganti -> scroll ke atas ->
   halaman membuka. Semua pergantian konten terjadi selagi tirai tertutup.

   Sequence TIDAK bergantung pada requestAnimationFrame saja. Lihat
   src/lib/race-delay.ts
   ========================================================================== */

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CLIENT } from "@/config/client.config";
import { labelForPath } from "@/lib/nav";
import { raceDelay } from "@/lib/race-delay";

const CLOSE_MS = 560;
const HOLD_MS = 140;
const OPEN_MS = 640;
const INTRO_MS = 1500;
/** Jaring pengaman kalau navigasi tidak pernah selesai. */
const NAV_TIMEOUT_MS = 6000;

type Phase = "idle" | "closing" | "open-pending" | "opening";
type Variant = "intro" | "curtain";

interface TransitionValue {
  navigate: (href: string) => void;
  isBusy: boolean;
}

const Ctx = createContext<TransitionValue>({ navigate: () => {}, isBusy: false });
export const useTransition = () => useContext(Ctx);

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [intro, setIntro] = useState(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const [variant, setVariant] = useState<Variant>("curtain");
  const [targetLabel, setTargetLabel] = useState("");
  const pending = useRef<string | null>(null);

  /* --- Loader pembuka saat pertama kali dibuka -------------------------- */
  useEffect(() => {
    let cancelled = false;
    raceDelay(INTRO_MS).then(() => {
      if (!cancelled) setIntro(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* --- Kunci scroll selama tirai tertutup ------------------------------- */
  useEffect(() => {
    const busy = intro || phase === "closing" || phase === "open-pending";
    document.documentElement.style.overflow = busy ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [intro, phase]);

  const navigate = useCallback(
    async (href: string) => {
      if (href === pathname || pending.current) return;

      pending.current = href;
      setVariant(href === "/" ? "intro" : "curtain");
      setTargetLabel(labelForPath(href));
      setPhase("closing");

      await raceDelay(CLOSE_MS);
      setPhase("open-pending");
      router.push(href);

      // Jaring pengaman: kalau halaman tidak pernah tiba, buka lagi.
      const guarded = pending.current;
      await raceDelay(NAV_TIMEOUT_MS);
      if (pending.current === guarded) {
        pending.current = null;
        setPhase("opening");
        await raceDelay(OPEN_MS);
        setPhase("idle");
      }
    },
    [pathname, router]
  );

  /* --- Halaman tujuan sudah tiba ---------------------------------------- */
  useEffect(() => {
    if (!pending.current || pending.current !== pathname) return;
    pending.current = null;

    let cancelled = false;
    window.scrollTo(0, 0);

    raceDelay(HOLD_MS).then(async () => {
      if (cancelled) return;
      setPhase("opening");
      await raceDelay(OPEN_MS);
      if (!cancelled) setPhase("idle");
    });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const closed = phase === "closing" || phase === "open-pending";
  const isBusy = intro || phase !== "idle";

  return (
    <Ctx.Provider value={{ navigate, isBusy }}>
      {children}

      {/* Tirai transisi */}
      <div
        aria-hidden={!closed}
        data-state={closed ? "closed" : phase === "opening" ? "opening" : "idle"}
        className={
          "pointer-events-none fixed inset-0 z-(--z-curtain) " +
          "translate-y-full transition-transform ease-[cubic-bezier(0.22,1,0.36,1)] " +
          "data-[state=closed]:translate-y-0 data-[state=closed]:duration-[560ms] " +
          "data-[state=opening]:-translate-y-full data-[state=opening]:duration-[640ms] " +
          "data-[state=idle]:duration-0"
        }
        style={{ backgroundColor: "var(--dark)" }}
      >
        <div className="flex h-full w-full items-end justify-between px-5 pb-8 md:px-10 md:pb-10">
          <span className="eyebrow" style={{ color: "var(--dark-muted)" }}>
            {CLIENT.name}
          </span>
          <span className="eyebrow" style={{ color: "var(--dark-muted)" }}>
            {targetLabel}
          </span>
        </div>
        <div
          className="absolute inset-x-0 top-0 h-px origin-left"
          style={{
            backgroundColor: "var(--accent-line)",
            transform: closed ? "scaleX(1)" : "scaleX(0)",
            transition: "transform 700ms cubic-bezier(0.22,1,0.36,1) 60ms",
          }}
        />
      </div>

      {/* Loader pembuka */}
      <IntroLoader show={intro || (variant === "intro" && closed)} />
    </Ctx.Provider>
  );
}

/* ---------------------------------------------------------------------------
   Loader pembuka. Garis teknis menggambar dirinya sendiri.
   Tanpa grain, tanpa noise, tanpa tekstur bintik.
--------------------------------------------------------------------------- */
function IntroLoader({ show }: { show: boolean }) {
  return (
    <div
      aria-hidden={!show}
      data-shown={show}
      className={
        "pointer-events-none fixed inset-0 z-(--z-curtain) flex flex-col " +
        "items-center justify-center gap-8 transition-transform duration-[680ms] " +
        "ease-[cubic-bezier(0.22,1,0.36,1)] data-[shown=false]:-translate-y-full " +
        "data-[shown=true]:translate-y-0"
      }
      style={{ backgroundColor: "var(--dark)" }}
      role="status"
      aria-live="polite"
      aria-label={show ? "Memuat halaman" : undefined}
    >
      <svg
        viewBox="0 0 240 240"
        className="w-32 md:w-40"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="120"
          cy="120"
          r="96"
          stroke="var(--dark-rule)"
          strokeWidth="1"
        />
        <circle
          cx="120"
          cy="120"
          r="72"
          stroke="var(--accent-line)"
          strokeWidth="2"
          className="draw-line"
          style={{ ["--len" as string]: "453" }}
          pathLength={453}
          strokeDasharray={453}
        />
        {/* Koordinat dibulatkan supaya hasil hitung di server dan di browser
            persis sama. Tanpa pembulatan, selisih pembulatan desimal memicu
            peringatan hydration mismatch. */}
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          const r = (v: number) => Math.round(v * 1000) / 1000;
          return (
            <line
              key={i}
              x1={r(120 + 100 * Math.cos(a))}
              y1={r(120 + 100 * Math.sin(a))}
              x2={r(120 + 112 * Math.cos(a))}
              y2={r(120 + 112 * Math.sin(a))}
              stroke="var(--dark-rule)"
              strokeWidth="2"
            />
          );
        })}
        <circle cx="120" cy="120" r="8" fill="var(--accent-line)" />
        <path
          d="M120 120L120 48"
          stroke="var(--accent-line)"
          strokeWidth="2"
          className="draw-line"
          style={{ ["--len" as string]: "72" }}
        />
      </svg>

      <span
        className="eyebrow"
        style={{ color: "var(--dark-muted)" }}
      >
        {CLIENT.name}
      </span>

      <span
        className="block h-px w-40 origin-left overflow-hidden"
        style={{ backgroundColor: "var(--dark-rule)" }}
      >
        <span
          className="block h-full w-full origin-left"
          style={{
            backgroundColor: "var(--accent-line)",
            transform: show ? "scaleX(1)" : "scaleX(0)",
            transition: "transform 1400ms cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </span>
    </div>
  );
}
