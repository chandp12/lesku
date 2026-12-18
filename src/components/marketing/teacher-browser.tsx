"use client";
import { useMemo, useState } from "react";
import { Search, SearchX, SlidersHorizontal } from "lucide-react";
import { TeacherCard } from "./teacher-card";
import { Select, Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { subjectList, type DemoTeacher } from "@/lib/demo-data";

export function TeacherBrowser({ teachers }: { teachers: DemoTeacher[] }) {
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("");
  const [subject, setSubject] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [maxRate, setMaxRate] = useState("");
  const [method, setMethod] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const cities = useMemo(() => [...new Set(teachers.map((t) => t.city))].sort(), [teachers]);
  const districts = useMemo(() => [...new Set(teachers.filter((t) => !city || t.city === city).map((t) => t.district))].sort(), [teachers, city]);

  const list = useMemo(() => teachers.filter((t) => {
    if (q && !`${t.name} ${t.headline}`.toLowerCase().includes(q.toLowerCase())) return false;
    if (level && !t.levels.includes(level as never)) return false;
    if (subject && !t.subjects.includes(subject)) return false;
    if (city && t.city !== city) return false;
    if (district && t.district !== district) return false;
    if (maxRate && t.rate > Number(maxRate)) return false;
    if (method && t.method !== method && t.method !== "HYBRID") return false;
    return true;
  }), [teachers, q, level, subject, city, district, maxRate, method]);

  const reset = () => { setQ(""); setLevel(""); setSubject(""); setCity(""); setDistrict(""); setMaxRate(""); setMethod(""); };

  return (
    <div>
      <div className="mb-8 rounded-2xl border border-border bg-card p-4 shadow-card sm:p-5">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama guru atau keahlian…" className="pl-10" aria-label="Cari guru" />
          </div>
          <Button variant="outline" className="lg:hidden" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}><SlidersHorizontal className="h-4 w-4" /> Filter</Button>
        </div>
        <div className={`${showFilters ? "grid" : "hidden"} mt-4 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid lg:grid-cols-6`}>
          <Select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Jenjang"><option value="">Semua jenjang</option>{["SD", "SMP", "SMA", "SMK"].map((l) => <option key={l}>{l}</option>)}</Select>
          <Select value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Mata pelajaran"><option value="">Semua mapel</option>{subjectList.map((s) => <option key={s.name}>{s.name}</option>)}</Select>
          <Select value={city} onChange={(e) => { setCity(e.target.value); setDistrict(""); }} aria-label="Kota"><option value="">Semua kota</option>{cities.map((c) => <option key={c}>{c}</option>)}</Select>
          <Select value={district} onChange={(e) => setDistrict(e.target.value)} aria-label="Kecamatan"><option value="">Semua kecamatan</option>{districts.map((c) => <option key={c}>{c}</option>)}</Select>
          <Select value={maxRate} onChange={(e) => setMaxRate(e.target.value)} aria-label="Tarif maksimum"><option value="">Semua tarif</option><option value="90000">≤ Rp90.000</option><option value="110000">≤ Rp110.000</option><option value="130000">≤ Rp130.000</option><option value="160000">≤ Rp160.000</option></Select>
          <Select value={method} onChange={(e) => setMethod(e.target.value)} aria-label="Metode belajar"><option value="">Semua metode</option><option value="HOME_VISIT">Tatap muka</option><option value="ONLINE">Online</option></Select>
        </div>
      </div>
      <div className="mb-5 flex items-center justify-between text-sm">
        <p className="font-semibold">{list.length} guru ditemukan</p>
        <button onClick={reset} className="font-semibold text-primary hover:underline">Reset filter</button>
      </div>
      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="Belum ada guru yang cocok" description="Coba longgarkan filter, atau ajukan kebutuhan les dan biarkan LesKu mencarikan guru." action={<Button onClick={reset}>Reset filter</Button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{list.map((t) => <TeacherCard key={t.id} t={t} />)}</div>
      )}
    </div>
  );
}
