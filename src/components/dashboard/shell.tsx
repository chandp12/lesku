"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn, initials } from "@/lib/utils";
import { navByRole } from "./nav";
import { roleLabel, type Role } from "@/lib/roles";
import { logout } from "@/features/auth/actions";

export function DashboardShell({ role, name, email, unread, children }: { role: Role; name: string; email: string | null; unread: number; children: React.ReactNode }) {
  const pathname = usePathname();
  const items = navByRole[role];
  const base = items[0].href;
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === base ? pathname === base : pathname === href || (pathname.startsWith(href + "/") && !items.some((i) => i.href !== href && i.href.startsWith(href + "/") && pathname.startsWith(i.href))));

  const Nav = ({ compact }: { compact?: boolean }) => (
    <nav aria-label="Navigasi dashboard" className="grid gap-1 px-3 pb-6">
      {items.map((i) => {
        const active = isActive(i.href);
        return (
          <Link key={i.href} href={i.href} title={compact ? i.label : undefined} aria-current={active ? "page" : undefined}
            className={cn("group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors", active ? "bg-primary text-primary-foreground shadow-[0_8px_20px_-10px_var(--primary)]" : "text-foreground/75 hover:bg-muted hover:text-foreground", compact && "justify-center px-0")}>
            <i.icon className="h-[18px] w-[18px] shrink-0" />
            {!compact && <span className="truncate">{i.label}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-muted/40">
      {/* Sidebar desktop/tablet */}
      <aside className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-card transition-[width] duration-200 md:flex", collapsed ? "w-[76px]" : "w-64")}>
        <div className={cn("flex h-16 items-center border-b border-border px-4", collapsed && "justify-center px-0")}>
          {collapsed ? <Link href="/" aria-label="LesKu"><img src="/icon.png" alt="LesKu" className="h-9 w-9" /></Link> : <Logo href={base} />}
        </div>
        <div className="flex-1 overflow-y-auto pt-4"><Nav compact={collapsed} /></div>
        <button onClick={() => setCollapsed((v) => !v)} className="m-3 hidden items-center justify-center gap-2 rounded-xl border border-border py-2 text-xs font-semibold text-muted-foreground hover:bg-muted lg:flex" aria-label="Ciutkan sidebar">
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <><PanelLeftClose className="h-4 w-4" /> Ciutkan</>}
        </button>
      </aside>

      {/* Drawer mobile */}
      {open && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setOpen(false)} aria-hidden />}
      <aside className={cn("fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-card shadow-2xl transition-transform duration-200 md:hidden", open ? "translate-x-0" : "-translate-x-full")} aria-hidden={!open}>
        <div className="flex h-16 items-center justify-between border-b border-border px-4"><Logo href={base} /><button onClick={() => setOpen(false)} aria-label="Tutup menu" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-muted"><X className="h-5 w-5" /></button></div>
        <div className="flex-1 overflow-y-auto pt-4"><Nav /></div>
      </aside>

      <div className={cn("transition-[padding] duration-200", collapsed ? "md:pl-[76px]" : "md:pl-64")}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setOpen(true)} aria-label="Buka menu" className="grid h-10 w-10 place-items-center rounded-xl border border-border bg-card md:hidden"><Menu className="h-5 w-5" /></button>
            <span className="hidden rounded-full bg-soft px-3 py-1 text-xs font-bold text-primary sm:inline">{roleLabel[role]}</span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href={`${base}/notifikasi`} aria-label={`Notifikasi, ${unread} belum dibaca`} className="relative grid h-10 w-10 place-items-center rounded-xl border border-border bg-card hover:bg-muted">
              <Bell className="h-[18px] w-[18px]" />
              {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-extrabold text-accent-foreground">{unread > 9 ? "9+" : unread}</span>}
            </Link>
            <div className="ml-1 flex items-center gap-3 rounded-xl border border-border bg-card py-1.5 pl-1.5 pr-2 sm:pr-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-xs font-extrabold text-primary-foreground">{initials(name) || "U"}</span>
              <div className="hidden min-w-0 leading-tight sm:block"><p className="max-w-[140px] truncate text-sm font-bold">{name}</p><p className="max-w-[140px] truncate text-xs text-muted-foreground">{email}</p></div>
              <form action={logout}><button type="submit" aria-label="Keluar" title="Keluar" className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-red-600"><LogOut className="h-4 w-4" /></button></form>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
