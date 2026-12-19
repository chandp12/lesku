import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoTeachers, type DemoTeacher, type Level } from "@/lib/demo-data";

const dayNames = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

/**
 * Daftar guru publik. Dilayani server dengan service role dan HANYA memilih kolom aman
 * (tanpa alamat lengkap, dokumen, email, telepon). Hanya guru berstatus APPROVED.
 * Jika database belum punya guru yang disetujui, tampilkan data demonstrasi (diberi label) bila allowDemo.
 */
export async function getPublicTeachers(opts: { allowDemo?: boolean } = {}): Promise<{ teachers: DemoTeacher[]; source: "database" | "demo" }> {
  const allowDemo = opts.allowDemo ?? true;
  const fallback = { teachers: allowDemo ? demoTeachers : [], source: "demo" as const };
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return fallback;
  try {
    const sb = createAdminClient();
    const { data: rows, error } = await sb
      .from("teachers")
      .select("id, headline, bio, hourly_rate, teaching_method, province, city, district, years_experience, profiles!inner(full_name, avatar_url, is_active)")
      .eq("status", "APPROVED");
    if (error || !rows) return fallback;
    const active = rows.filter((r: any) => r.profiles?.is_active);
    if (active.length === 0) return fallback;
    const ids = active.map((r: any) => r.id);
    const [{ data: ts }, { data: av }, { data: edu }, { data: exp }, { data: rv }] = await Promise.all([
      sb.from("teacher_subjects").select("teacher_id, subjects(name), education_levels(code)").in("teacher_id", ids),
      sb.from("teacher_availabilities").select("teacher_id, day_of_week").in("teacher_id", ids),
      sb.from("teacher_educations").select("teacher_id, institution, degree, major, start_year, end_year").in("teacher_id", ids),
      sb.from("teacher_experiences").select("teacher_id, organization, position, start_year, end_year").in("teacher_id", ids),
      sb.from("reviews").select("teacher_id, rating").in("teacher_id", ids),
    ]);
    const teachers: DemoTeacher[] = active.map((r: any, i: number) => {
      const mine = (ts ?? []).filter((x: any) => x.teacher_id === r.id);
      const days = [...new Set((av ?? []).filter((x: any) => x.teacher_id === r.id).map((x: any) => dayNames[x.day_of_week]))];
      const ratings = (rv ?? []).filter((x: any) => x.teacher_id === r.id).map((x: any) => x.rating as number);
      return {
        id: r.id, name: r.profiles.full_name, headline: r.headline ?? "Guru mitra LesKu", bio: r.bio ?? "",
        education: (edu ?? []).filter((e: any) => e.teacher_id === r.id).map((e: any) => ({ institution: e.institution, degree: `${e.degree}${e.major ? " " + e.major : ""}`, years: `${e.start_year ?? ""}–${e.end_year ?? ""}` })),
        experience: (exp ?? []).filter((e: any) => e.teacher_id === r.id).map((e: any) => ({ org: e.organization, position: e.position, years: `${e.start_year ?? ""}–${e.end_year ?? "sekarang"}` })),
        subjects: [...new Set(mine.map((x: any) => x.subjects?.name).filter(Boolean))] as string[],
        levels: [...new Set(mine.map((x: any) => x.education_levels?.code).filter(Boolean))] as Level[],
        city: r.city ?? "-", province: r.province ?? "-", district: r.district ?? "-",
        rate: r.hourly_rate, method: r.teaching_method, yearsExperience: r.years_experience,
        rating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null, reviewCount: ratings.length,
        available: days.length > 0, hue: (i * 47 + 20) % 360, days, avatarUrl: r.profiles.avatar_url,
      };
    });
    return { teachers, source: "database" };
  } catch (e) {
    console.error("[public-teachers]", e);
    return fallback;
  }
}

export async function getPublicTeacher(id: string) {
  const { teachers, source } = await getPublicTeachers();
  return { teacher: teachers.find((t) => t.id === id) ?? null, source };
}
