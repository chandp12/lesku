import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CalendarCheck2, MapPin, Star, Trophy, UserX } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, StatusBadge } from "@/components/dashboard/ui";
import { ActionForm } from "@/components/dashboard/forms";
import { KV } from "@/components/dashboard/bits";
import { Field, Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { assignAndSchedule } from "@/features/admin/actions";
import { loadMatch, suggestFor } from "@/services/match-loader";
import { dayName, methodText, packageText } from "@/lib/labels";
import { fmtDateTime, fmtRange, fmtDateLong } from "@/lib/format";
import { cn, rupiah } from "@/lib/utils";

export const metadata = { title: "Rekomendasi Guru" };
const parts = [["subject", "Mapel"], ["level", "Jenjang"], ["location", "Lokasi"], ["availability", "Jadwal"], ["rate", "Tarif"], ["experience", "Pengalaman"]] as const;

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ guru?: string }> }) {
  const { id } = await params; const { guru } = await searchParams;
  const { supabase } = await requireRole("ADMIN");
  const m = await loadMatch(supabase, id);
  if (!m) notFound();
  const { request: r, student: st, ranked, weights } = m;
  const open = ["NEW", "MATCHING"].includes(r.status);
  const chosen = open ? (guru && ranked.find((x) => x.teacherId === guru)) || null : null;
  const slots = chosen ? await suggestFor(supabase, m, chosen.teacherId) : [];
  const ct = chosen ? m.byId.get(chosen.teacherId)! : null;

  return (
    <>
      <Link href="/dashboard/admin/pencocokan" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />Kembali</Link>
      <PageHeader title={`${st.full_name} · ${r.subjects?.name}`} description={`Orang tua: ${m.parent?.full_name ?? "—"}`} actions={<StatusBadge status={r.status} />} />
      <Panel className="mb-6"><dl className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <KV label="Jenjang">Kelas {st.grade}</KV><KV label="Frekuensi">{r.sessions_per_week}x/minggu · {r.duration_minutes} menit</KV>
        <KV label="Paket">{packageText[r.package]}</KV><KV label="Metode">{methodText[r.method]}</KV>
        <KV label="Hari pilihan">{(r.preferred_days ?? []).map((d: number) => dayName[d]).join(", ")}</KV><KV label="Jam pilihan">{r.preferred_start ? `${r.preferred_start.slice(0, 5)}–${r.preferred_end?.slice(0, 5)}` : ""}</KV>
        <KV label="Anggaran maks.">{r.budget_max ? `${rupiah(r.budget_max)}/jam` : ""}</KV><KV label="Lokasi">{r.study_address || st.study_address || r.city}</KV>
        <div className="sm:col-span-2 lg:col-span-4"><KV label="Tujuan belajar">{r.goal}</KV></div>
        {st.special_needs && <div className="sm:col-span-2 lg:col-span-4"><KV label="Kebutuhan khusus (terbatas)">{st.special_needs}</KV></div>}
      </dl></Panel>

      <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><Trophy className="h-5 w-5 text-accent" />Rekomendasi guru <span className="text-sm font-medium text-muted-foreground">({ranked.length} memenuhi syarat)</span></h2>
      {ranked.length === 0 ? <EmptyState icon={UserX} title="Belum ada guru yang memenuhi syarat" description="Guru harus berstatus Disetujui, aktif, menguasai mapel dan jenjang ini, serta tersedia pada hari/jam yang diminta. Minta orang tua melonggarkan preferensi waktu, atau tunggu guru baru." /> : (
        <div className="grid gap-4">
          {ranked.map((x, i) => {
            const t = m.byId.get(x.teacherId)!; const on = chosen?.teacherId === x.teacherId;
            return (
              <div key={x.teacherId} className={cn("rounded-2xl border bg-card p-5 shadow-card", on ? "border-primary ring-2 ring-primary/20" : "border-border")}>
                <div className="flex flex-wrap items-center gap-4">
                  <span className={cn("grid h-11 w-11 place-items-center rounded-xl text-sm font-extrabold", i === 0 ? "bg-accent text-accent-foreground" : "bg-muted")}>#{i + 1}</span>
                  <div className="min-w-0 flex-1"><p className="font-bold">{x.name}</p><p className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{[t.district, t.city].filter(Boolean).join(", ") || "—"}{x.distanceKm != null && ` · ±${x.distanceKm} km`}</span><span className="inline-flex items-center gap-1"><Star className="h-3 w-3" />{t.years} th</span><span>{rupiah(x.rate)}/jam</span></p></div>
                  <div className="text-right"><p className="text-3xl font-extrabold text-primary">{x.score.toFixed(0)}</p><p className="text-[11px] text-muted-foreground">skor / 100</p></div>
                  {open && <Link href={`?guru=${x.teacherId}#jadwal`} scroll={false} className={cn("rounded-xl px-4 py-2 text-sm font-semibold", on ? "bg-primary text-primary-foreground" : "border border-border hover:bg-muted")}>{on ? "Dipilih" : "Pilih guru"}</Link>}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-6">
                  {parts.map(([k, label]) => (
                    <div key={k}><div className="mb-1 flex justify-between text-[11px] font-semibold text-muted-foreground"><span>{label}</span><span>{Math.round(x.breakdown[k] * 100)}%</span></div><div className="h-1.5 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-gradient-to-r from-primary to-accent" style={{ width: `${x.breakdown[k] * 100}%` }} /></div></div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <p className="mt-3 text-xs text-muted-foreground">Bobot saat ini: mapel {weights.subject}, jenjang {weights.level}, lokasi {weights.location}, jadwal {weights.availability}, tarif {weights.rate}, pengalaman {weights.experience} (ubah di Pengaturan).</p>

      {chosen && ct && (
        <div id="jadwal" className="mt-8 scroll-mt-24">
          <Panel title={`Setujui penugasan: ${chosen.name}`} description="Slot di bawah dihitung dari ketersediaan guru dan jadwal anak, tanpa bentrok. Jadwal baru resmi setelah Anda menyetujui.">
            <div className="p-5">
              <ActionForm action={assignAndSchedule} submit="Setujui guru & terbitkan jadwal" variant="accent" className="grid gap-5">
                <input type="hidden" name="request_id" value={id} /><input type="hidden" name="teacher_id" value={chosen.teacherId} />
                <Field label="Tarif per jam (Rp)" hint="Default mengikuti tarif guru. Total tagihan = tarif × durasi × jumlah pertemuan."><Input name="rate" type="number" min={0} step={1000} defaultValue={chosen.rate} required className="max-w-xs" /></Field>
                <fieldset>
                  <legend className="mb-2 flex items-center gap-2 text-sm font-semibold"><CalendarCheck2 className="h-4 w-4 text-primary" />Slot yang disarankan ({slots.length})</legend>
                  {slots.length === 0 ? <p className="rounded-xl bg-amber-500/10 p-3 text-sm">Tidak ada slot kosong yang cocok pada 4–8 minggu ke depan. Tambahkan slot manual di bawah.</p> : (
                    <div className="grid gap-2 sm:grid-cols-2">{slots.map((sl) => (
                      <label key={sl.start} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/30 px-3.5 py-2.5 text-sm has-[:checked]:border-primary has-[:checked]:bg-soft">
                        <input type="checkbox" name="slot" value={`${sl.start}|${sl.end}`} defaultChecked className="h-4 w-4 accent-[var(--primary)]" />
                        <span><b>{fmtDateLong(sl.start)}</b><br /><span className="text-muted-foreground">{fmtRange(sl.start, sl.end)} WIB</span></span>
                      </label>))}</div>)}
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2"><Field label="Slot manual: mulai (WIB)" hint="Opsional. Harus dalam jam ketersediaan guru."><Input name="manual_start" type="datetime-local" /></Field><Field label="Slot manual: selesai (WIB)"><Input name="manual_end" type="datetime-local" /></Field></div>
                <p className="text-xs text-muted-foreground">Ketersediaan guru: {ct.windows.map((w) => `${dayName[w.day]} ${w.start.slice(0, 5)}–${w.end.slice(0, 5)}`).join(" · ") || "belum diatur"}. Waktu terakhir diterbitkan: {fmtDateTime(new Date())}.</p>
              </ActionForm>
            </div>
          </Panel>
        </div>
      )}
      <span className="hidden"><Badge /></span>
    </>
  );
}
