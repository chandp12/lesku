import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { demoTeachers, type DemoTeacher, type Level } from "@/lib/demo-data";

const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/** Guru yang tampil publik: hanya yang APPROVED (via view public_teachers). Fallback ke data demonstrasi bila DB belum aktif/kosong. */
export async function getPublicTeachers(): Promise<{ teachers: DemoTeacher[]; source: "database" | "demo" }> {
  if (!isSupabaseConfigured) return { teachers: demoTeachers, source: "demo" };
  try {
    const sb = await createClient();
    const { data: rows, error } = await sb.from("public_teachers").select("*");
    if (error || !rows || rows.length === 0) return { teachers: demoTeachers, source: "demo" };
    const ids = rows.map((r) => r.id);
    const [{ data: ts }, { data: av }, { data: edu }, { data: exp }] = await Promise.all([
      sb.from("teacher_subjects").select("teacher_id, subjects(name), education_levels(code)").in("teacher_id", ids),
      sb.from("teacher_availabilities").select("teacher_id, day_of_week").in("teacher_id", ids),
      sb.from("teacher_educations").select("*").in("teacher_id", ids),
      sb.from("teacher_experiences").select("*").in("teacher_id", ids),
    ]);
    const teachers: DemoTeacher[] = rows.map((r, i) => {
      const mine = (ts ?? []).filter((x) => x.teacher_id === r.id);
      const subjects = [...new Set(mine.map((x) => (x.subjects as unknown as { name: string })?.name).filter(Boolean))];
      const levels = [...new Set(mine.map((x) => (x.education_levels as unknown as { code: Level })?.code).filter(Boolean))] as Level[];
      const days = [...new Set((av ?? []).filter((x) => x.teacher_id === r.id).map((x) => dayNames[x.day_of_week]))];
      return {
        id: r.id, name: r.full_name, headline: r.headline ?? "Guru mitra LesKu", bio: r.bio ?? "",
        education: (edu ?? []).filter((e) => e.teacher_id === r.id).map((e) => ({ institution: e.institution, degree: `${e.degree}${e.major ? " " + e.major : ""}`, years: `${e.start_year ?? ""}–${e.end_year ?? ""}` })),
        experience: (exp ?? []).filter((e) => e.teacher_id === r.id).map((e) => ({ org: e.organization, position: e.position, years: `${e.start_year ?? ""}–${e.end_year ?? "sekarang"}` })),
        subjects, levels, city: r.city ?? "-", province: r.province ?? "-", district: r.district ?? "-",
        rate: r.hourly_rate, method: r.teaching_method, yearsExperience: r.years_experience,
        rating: r.rating ? Number(r.rating) : null, reviewCount: Number(r.review_count ?? 0),
        available: days.length > 0, hue: (i * 47 + 20) % 360, days,
      };
    });
    return { teachers, source: "database" };
  } catch {
    return { teachers: demoTeachers, source: "demo" };
  }
}

export async function getPublicTeacher(id: string) {
  const { teachers, source } = await getPublicTeachers();
  return { teacher: teachers.find((t) => t.id === id) ?? null, source };
}
