// Mockup tampilan aplikasi dibuat dari HTML/CSS (bukan tangkapan layar). Semua angka adalah contoh simulasi.
import { Bell, CalendarDays, CheckCircle2, CreditCard, GraduationCap, LayoutDashboard, Search, ShieldCheck, Sparkles, Users, UsersRound, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

function Frame({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-card shadow-pop", className)}>
      <div className="flex items-center gap-2 border-b border-border bg-muted/70 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 truncate rounded-md bg-card px-3 py-0.5 text-[11px] font-medium text-muted-foreground">{title}</span>
      </div>
      <div className="flex min-h-[300px]">{children}</div>
    </div>
  );
}

function Side({ items, active }: { items: { i: React.ElementType; t: string }[]; active: number }) {
  return (
    <div className="hidden w-36 shrink-0 border-r border-border bg-muted/40 p-3 sm:block">
      <div className="mb-3 h-5 w-16 rounded bg-primary/80" />
      {items.map((x, k) => (
        <div key={x.t} className={cn("mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-semibold", k === active ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
          <x.i className="h-3.5 w-3.5" />{x.t}
        </div>
      ))}
    </div>
  );
}

const Stat = ({ i: I, v, l, c }: { i: React.ElementType; v: string; l: string; c: string }) => (
  <div className="rounded-xl border border-border bg-card p-3">
    <div className={cn("mb-2 grid h-7 w-7 place-items-center rounded-lg", c)}><I className="h-3.5 w-3.5" /></div>
    <p className="text-base font-extrabold leading-none">{v}</p><p className="mt-1 text-[10px] text-muted-foreground">{l}</p>
  </div>
);

export function ParentMock() {
  return (
    <Frame title="lesku.example/dashboard/orang-tua">
      <Side active={0} items={[{ i: LayoutDashboard, t: "Dashboard" }, { i: UsersRound, t: "Anak Saya" }, { i: Search, t: "Cari Guru" }, { i: CalendarDays, t: "Jadwal" }, { i: CreditCard, t: "Pembayaran" }]} />
      <div className="flex-1 p-4">
        <p className="text-sm font-extrabold">Halo, Ibu Maya 👋</p><p className="mb-3 text-[10px] text-muted-foreground">Contoh data simulasi</p>
        <div className="grid grid-cols-3 gap-2"><Stat i={UsersRound} v="2" l="Anak terdaftar" c="bg-soft text-primary" /><Stat i={CalendarDays} v="3" l="Les aktif" c="bg-orange-500/15 text-accent" /><Stat i={CreditCard} v="1" l="Tagihan" c="bg-amber-500/15 text-amber-600" /></div>
        <div className="mt-3 rounded-xl border border-border p-3">
          <p className="mb-2 text-[11px] font-bold">Jadwal terdekat</p>
          {[["Dinda · Matematika", "Sen 16:00"], ["Dion · Bahasa Inggris", "Rab 15:30"]].map(([a, b]) => (
            <div key={a} className="mb-1.5 flex items-center justify-between rounded-lg bg-muted/60 px-2.5 py-2 text-[11px]"><span className="font-semibold">{a}</span><span className="text-primary">{b}</span></div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

export function TeacherMock() {
  return (
    <Frame title="lesku.example/dashboard/guru">
      <Side active={0} items={[{ i: LayoutDashboard, t: "Dashboard" }, { i: CalendarDays, t: "Jadwal" }, { i: Users, t: "Siswa Saya" }, { i: GraduationCap, t: "Riwayat" }, { i: Wallet, t: "Honor" }]} />
      <div className="flex-1 p-4">
        <div className="mb-3 flex items-center justify-between"><p className="text-sm font-extrabold">Dashboard Guru</p><span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-600"><ShieldCheck className="h-3 w-3" />Terverifikasi</span></div>
        <div className="grid grid-cols-3 gap-2"><Stat i={Users} v="6" l="Siswa aktif" c="bg-soft text-primary" /><Stat i={CalendarDays} v="9" l="Jadwal minggu ini" c="bg-orange-500/15 text-accent" /><Stat i={Wallet} v="Rp2,1jt" l="Honor bulan ini" c="bg-emerald-500/15 text-emerald-600" /></div>
        <div className="mt-3 rounded-xl border border-border p-3">
          <p className="mb-2 text-[11px] font-bold">Ketersediaan mingguan</p>
          <div className="grid grid-cols-7 gap-1">{["S", "S", "R", "K", "J", "S", "M"].map((d, i) => <div key={i} className={cn("grid h-9 place-items-center rounded-md text-[10px] font-bold", [0, 2, 4, 5].includes(i) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>{d}</div>)}</div>
        </div>
      </div>
    </Frame>
  );
}

export function AdminMock() {
  const bars = [38, 52, 44, 68, 60, 86];
  return (
    <Frame title="lesku.example/dashboard/admin">
      <Side active={0} items={[{ i: LayoutDashboard, t: "Dashboard" }, { i: ShieldCheck, t: "Verifikasi" }, { i: Sparkles, t: "Pencocokan" }, { i: CalendarDays, t: "Jadwal" }, { i: CreditCard, t: "Pembayaran" }]} />
      <div className="flex-1 p-4">
        <p className="mb-3 text-sm font-extrabold">Ringkasan Operasional</p>
        <div className="grid grid-cols-4 gap-2"><Stat i={UsersRound} v="124" l="Orang tua" c="bg-soft text-primary" /><Stat i={Users} v="38" l="Guru" c="bg-orange-500/15 text-accent" /><Stat i={ShieldCheck} v="5" l="Menunggu" c="bg-amber-500/15 text-amber-600" /><Stat i={CheckCircle2} v="21" l="Permintaan" c="bg-emerald-500/15 text-emerald-600" /></div>
        <div className="mt-3 rounded-xl border border-border p-3">
          <p className="mb-2 text-[11px] font-bold">Pendaftaran 6 bulan</p>
          <div className="flex h-24 items-end gap-2">{bars.map((h, i) => <div key={i} style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }} className="bar-grow flex-1 rounded-t-md bg-gradient-to-t from-primary to-primary/60" />)}</div>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">Data simulasi untuk demonstrasi.</p>
      </div>
    </Frame>
  );
}

export function MatchMock() {
  return (
    <Frame title="Pencocokan Guru · rekomendasi sistem" className="min-h-0">
      <div className="flex-1 p-4">
        <div className="mb-3 flex items-center gap-2"><Sparkles className="h-4 w-4 text-accent" /><p className="text-sm font-extrabold">Rekomendasi guru</p><Bell className="ml-auto h-4 w-4 text-muted-foreground" /></div>
        {[["Rina K.", 96, "w-[96%]"], ["Fajar N.", 84, "w-[84%]"], ["Ayu P.", 71, "w-[71%]"]].map(([n, s, w]) => (
          <div key={n as string} className="mb-2 rounded-xl border border-border p-3">
            <div className="mb-1.5 flex items-center justify-between text-xs"><span className="font-bold">{n}</span><span className="font-extrabold text-primary">{s}</span></div>
            <div className="h-2 rounded-full bg-muted"><div className={cn("bar-grow h-2 origin-left rounded-full bg-gradient-to-r from-primary to-accent", w as string)} style={{ animationName: "none" }} /></div>
          </div>
        ))}
      </div>
    </Frame>
  );
}
