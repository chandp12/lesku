import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";

const esc = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // cegah formula injection di Excel
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

export async function GET(req: NextRequest) {
  const s = await getSession();
  if (!s || s.profile.role !== "ADMIN" || !s.profile.is_active) return new NextResponse("Forbidden", { status: 403 });
  const type = req.nextUrl.searchParams.get("type");
  let rows: unknown[][] = [];
  if (type === "pembayaran") {
    const { data } = await s.supabase.from("payments").select("invoice_no, amount, status, is_simulation, paid_at, created_at, lesson_packages(students(full_name), subjects(name))").order("created_at", { ascending: false });
    rows = [["Faktur", "Anak", "Mapel", "Jumlah", "Status", "Simulasi", "Dibuat", "Dibayar"], ...(data ?? []).map((p: any) => [p.invoice_no, p.lesson_packages?.students?.full_name, p.lesson_packages?.subjects?.name, p.amount, p.status, p.is_simulation ? "ya" : "tidak", p.created_at, p.paid_at])];
  } else if (type === "jadwal") {
    const { data } = await s.supabase.from("schedules").select("starts_at, ends_at, status, students(full_name), subjects(name), teachers(profiles(full_name))").order("starts_at", { ascending: false });
    rows = [["Mulai", "Selesai", "Siswa", "Mapel", "Guru", "Status"], ...(data ?? []).map((x: any) => [x.starts_at, x.ends_at, x.students?.full_name, x.subjects?.name, x.teachers?.profiles?.full_name, x.status])];
  } else return new NextResponse("Tipe tidak dikenal", { status: 400 });
  const csv = "\uFEFF" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  return new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="lesku-${type}.csv"`, "Cache-Control": "no-store" } });
}
