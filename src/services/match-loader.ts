import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { defaultWeights, rank, type MatchRequest, type MatchResult, type MatchTeacher, type Weights } from "./matching";
import { suggestSlots, type Slot } from "./scheduling";

export async function loadWeights(sb: SupabaseClient): Promise<Weights> {
  const { data } = await sb.from("admin_settings").select("value").eq("key", "matching_weights").maybeSingle();
  return { ...defaultWeights, ...((data?.value as Partial<Weights>) ?? {}) };
}

export async function loadMatch(sb: SupabaseClient, requestId: string) {
  const { data: r } = await sb.from("lesson_requests").select("*, students(*), subjects(id, name)").eq("id", requestId).maybeSingle();
  if (!r) return null;
  const st = r.students;
  const { data: parent } = await sb.from("profiles").select("full_name, phone").eq("id", r.parent_id).maybeSingle();
  const req: MatchRequest = {
    subjectId: r.subject_id, levelId: st.level_id, city: r.city ?? st.city, district: st.district,
    lat: st.lat != null ? Number(st.lat) : null, lng: st.lng != null ? Number(st.lng) : null,
    preferredDays: r.preferred_days ?? [], prefStart: r.preferred_start, prefEnd: r.preferred_end, budgetMax: r.budget_max,
  };
  const { data: ts } = await sb
    .from("teachers")
    .select("id, status, hourly_rate, years_experience, city, district, approx_lat, approx_lng, service_radius_km, profiles!inner(full_name, is_active), teacher_subjects(subject_id, level_id), teacher_availabilities(day_of_week, start_time, end_time), teacher_service_areas(city)")
    .eq("status", "APPROVED");
  const teachers: MatchTeacher[] = (ts ?? []).map((t: any) => ({
    id: t.id, name: t.profiles.full_name, status: t.status, active: t.profiles.is_active, rate: t.hourly_rate, years: t.years_experience,
    city: t.city, district: t.district, lat: t.approx_lat != null ? Number(t.approx_lat) : null, lng: t.approx_lng != null ? Number(t.approx_lng) : null, radiusKm: t.service_radius_km,
    teaching: t.teacher_subjects.map((x: any) => ({ subjectId: x.subject_id, levelId: x.level_id })),
    windows: t.teacher_availabilities.map((x: any) => ({ day: x.day_of_week, start: x.start_time, end: x.end_time })),
    serviceCities: t.teacher_service_areas.map((x: any) => x.city),
  }));
  const weights = await loadWeights(sb);
  const ranked: MatchResult[] = rank(req, teachers, weights);
  const byId = new Map(teachers.map((t) => [t.id, t]));
  return { request: r, student: st, parent, req, ranked, byId, weights };
}

export async function suggestFor(sb: SupabaseClient, m: NonNullable<Awaited<ReturnType<typeof loadMatch>>>, teacherId: string): Promise<Slot[]> {
  const t = m.byId.get(teacherId);
  if (!t) return [];
  const now = new Date().toISOString();
  const active = ["PROPOSED", "PUBLISHED", "RESCHEDULED"];
  const [{ data: tb }, { data: sb2 }, { data: ud }] = await Promise.all([
    sb.from("schedules").select("starts_at, ends_at").eq("teacher_id", teacherId).in("status", active).gte("ends_at", now),
    sb.from("schedules").select("starts_at, ends_at").eq("student_id", m.student.id).in("status", active).gte("ends_at", now),
    sb.from("teacher_unavailable_dates").select("date").eq("teacher_id", teacherId),
  ]);
  const r = m.request;
  const single = r.package === "SINGLE";
  return suggestSlots({
    windows: t.windows, unavailableDates: (ud ?? []).map((x: any) => x.date),
    teacherBusy: (tb ?? []).map((x: any) => ({ start: x.starts_at, end: x.ends_at })), studentBusy: (sb2 ?? []).map((x: any) => ({ start: x.starts_at, end: x.ends_at })),
    preferredDays: r.preferred_days ?? [], prefStart: r.preferred_start, prefEnd: r.preferred_end,
    durationMin: r.duration_minutes, sessionsPerWeek: single ? 1 : r.sessions_per_week, weeks: single ? 1 : r.package === "WEEKLY" ? 1 : 4,
  });
}
