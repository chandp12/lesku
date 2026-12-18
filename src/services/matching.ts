// Algoritma skor kecocokan guru. Fungsi murni agar mudah diuji.
export interface Weights { subject: number; level: number; location: number; availability: number; rate: number; experience: number }
export const defaultWeights: Weights = { subject: 25, level: 20, location: 20, availability: 20, rate: 10, experience: 5 };

export interface Win { day: number; start: string; end: string } // "HH:MM:SS"

export interface MatchRequest {
  subjectId: number; levelId: number; city: string | null; district: string | null; lat: number | null; lng: number | null;
  preferredDays: number[]; prefStart: string | null; prefEnd: string | null; budgetMax: number | null;
}
export interface MatchTeacher {
  id: string; name: string; status: string; active: boolean; rate: number; years: number; city: string | null; district: string | null;
  lat: number | null; lng: number | null; radiusKm: number;
  teaching: { subjectId: number; levelId: number }[]; windows: Win[]; serviceCities: string[];
}
export interface MatchResult {
  teacherId: string; name: string; score: number; distanceKm: number | null; rate: number;
  breakdown: { subject: number; level: number; location: number; availability: number; rate: number; experience: number };
}

export function haversineKm(a: [number, number], b: [number, number]) {
  const R = 6371, rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Kembalikan null bila guru gugur dari syarat wajib (belum disetujui/ditangguhkan, bukan mapel/jenjang, tidak tersedia). */
export function scoreTeacher(req: MatchRequest, t: MatchTeacher, w: Weights = defaultWeights): MatchResult | null {
  if (t.status !== "APPROVED" || !t.active) return null;
  const teachesSubject = t.teaching.some((x) => x.subjectId === req.subjectId && x.levelId === req.levelId);
  if (!teachesSubject) return null;

  // Ketersediaan: harus ada jendela pada salah satu hari yang diminta dan beririsan dengan jam preferensi.
  const days = req.preferredDays.length ? req.preferredDays : [0, 1, 2, 3, 4, 5, 6];
  const ps = req.prefStart ? toMin(req.prefStart) : 0, pe = req.prefEnd ? toMin(req.prefEnd) : 24 * 60;
  const covered = days.filter((d) => t.windows.some((x) => x.day === d && toMin(x.start) < pe && toMin(x.end) > ps));
  if (covered.length === 0) return null;
  const availability = req.preferredDays.length ? covered.length / req.preferredDays.length : 0.75;

  // Jenjang: spesialis jenjang tersebut mendapat nilai penuh.
  const levelsTaught = new Set(t.teaching.map((x) => x.levelId));
  const level = levelsTaught.size === 1 ? 1 : levelsTaught.size === 2 ? 0.9 : 0.8;

  // Lokasi: jarak (bila ada koordinat) relatif terhadap radius layanan, atau kecocokan kota/kecamatan.
  let distanceKm: number | null = null;
  let location: number;
  if (req.lat != null && req.lng != null && t.lat != null && t.lng != null) {
    distanceKm = Math.round(haversineKm([req.lat, req.lng], [t.lat, t.lng]) * 10) / 10;
    location = Math.max(0, 1 - distanceKm / Math.max(t.radiusKm, 1));
  } else if (req.city && t.city && req.city.toLowerCase() === t.city.toLowerCase()) {
    location = req.district && t.district && req.district.toLowerCase() === t.district.toLowerCase() ? 1 : 0.7;
  } else if (req.city && t.serviceCities.some((c) => c.toLowerCase() === req.city!.toLowerCase())) {
    location = 0.6;
  } else {
    location = 0.1;
  }

  const rate = req.budgetMax ? (t.rate <= req.budgetMax ? 1 : Math.max(0, 1 - (t.rate - req.budgetMax) / req.budgetMax)) : Math.max(0.3, 1 - t.rate / 250000);
  const experience = Math.min(t.years / 10, 1);

  const parts = { subject: 1, level, location, availability, rate, experience };
  const total = w.subject + w.level + w.location + w.availability + w.rate + w.experience || 1;
  const score = (Object.keys(parts) as (keyof Weights)[]).reduce((s, k) => s + parts[k] * w[k], 0) / total * 100;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  return {
    teacherId: t.id, name: t.name, score: r2(score), distanceKm, rate: t.rate,
    breakdown: { subject: r2(parts.subject), level: r2(level), location: r2(location), availability: r2(availability), rate: r2(rate), experience: r2(experience) },
  };
}

export function rank(req: MatchRequest, teachers: MatchTeacher[], w?: Weights) {
  return teachers.map((t) => scoreTeacher(req, t, w)).filter((x): x is MatchResult => x !== null).sort((a, b) => b.score - a.score);
}
