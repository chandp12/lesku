"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogIn, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/keunggulan", label: "Keunggulan" },
  { href: "/tampilan", label: "Tampilan" },
  { href: "/layanan", label: "Layanan" },
  { href: "/guru", label: "Guru" },
  { href: "/artikel", label: "Artikel" },
  { href: "/faq", label: "FAQ" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={cn("sticky top-0 z-40 w-full transition-all", scrolled ? "border-b border-border bg-background/85 backdrop-blur-xl" : "bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Logo priority />
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={cn("rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-muted", active ? "text-primary" : "text-foreground/80")}>
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <ButtonLink href="/masuk" variant="outline" size="sm" className="hidden sm:inline-flex"><LogIn className="h-4 w-4" /> Masuk Aplikasi</ButtonLink>
          <ButtonLink href="/daftar" size="sm" className="hidden sm:inline-flex">Daftar</ButtonLink>
          <button type="button" aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card lg:hidden">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-border bg-background px-4 pb-6 pt-3 shadow-card lg:hidden">
          <nav className="grid gap-1" aria-label="Navigasi seluler">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-xl px-3 py-3 text-base font-semibold hover:bg-muted">{l.label}</Link>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <ButtonLink href="/masuk" variant="outline">Masuk Aplikasi</ButtonLink>
            <ButtonLink href="/daftar">Daftar</ButtonLink>
          </div>
        </div>
      )}
    </header>
  );
}
