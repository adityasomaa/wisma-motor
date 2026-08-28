import { PLACE_PAGE } from "@/config/client.config";

/** Menu utama. Rute /admin sengaja tidak ada di sini. */
export const NAV = [
  { href: "/", label: "Home" },
  { href: "/layanan", label: "Layanan" },
  { href: "/booking", label: "Booking Servis" },
  { href: PLACE_PAGE.href, label: PLACE_PAGE.label },
  { href: "/kontak", label: "Kontak" },
] as const;

export const LEGAL = [
  { href: "/privasi", label: "Kebijakan Privasi" },
  { href: "/ketentuan", label: "Ketentuan Layanan" },
] as const;

export function labelForPath(pathname: string): string {
  const hit = [...NAV, ...LEGAL].find((n) => n.href === pathname);
  if (hit) return hit.label;
  if (pathname.startsWith("/admin")) return "Admin";
  return "";
}
