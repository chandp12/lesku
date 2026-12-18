import Link from "next/link";
import { ArrowLeft, BadgeCheck, CalendarCheck2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { HeroIllustration } from "@/components/ui/illustrations";
import { ThemeToggle } from "./theme-toggle";

export function AuthShell({ title, subtitle, children, footer, chip, variant = "default" }: { title: string; subtitle: string; children: React.ReactNode; footer?: React.ReactNode; chip?: React.ReactNode; variant?: "default" | "admin" }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,1.05fr)]">
      <div className="flex flex-col px-4 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo priority />
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary sm:inline-flex"><ArrowLeft className="h-4 w-4" /> Beranda</Link>
            <ThemeToggle />
          </div>
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          {chip && <div className="mb-4">{chip}</div>}
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
      <aside className={`relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-center lg:px-14 ${variant === "admin" ? "bg-[#0b1d3d]" : "bg-soft"}`} aria-hidden>
        <div className="dot-grid absolute inset-0 opacity-60" />
        <div className="relative"><HeroIllustration className="mx-auto max-w-lg" />
          <ul className="mx-auto mt-8 grid max-w-md gap-3 text-sm font-semibold">
            {[[BadgeCheck, "Guru privat terverifikasi"], [CalendarCheck2, "Jadwal otomatis tanpa bentrok"], [ShieldCheck, "Data anak dan alamat terlindungi"]].map(([I, t], i) => {
              const C = I as typeof BadgeCheck;
              return <li key={i} className="flex items-center gap-3 rounded-xl bg-card/80 px-4 py-3 shadow-card backdrop-blur"><C className="h-5 w-5 text-primary" />{t as string}</li>;
            })}
          </ul>
        </div>
      </aside>
    </div>
  );
}
