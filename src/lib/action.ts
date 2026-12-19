import "server-only";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth";
import type { Role } from "@/lib/roles";

export type Result = { ok: boolean; message: string };
export class UserError extends Error {}

type Err = { code?: string; message?: string } | null | undefined;

/** Ubah error Postgres/PostgREST menjadi pesan yang aman dan ramah. Pesan RAISE EXCEPTION (P0001) memang ditulis untuk pengguna. */
export function mapError(e: Err): string {
  if (!e) return "Terjadi kesalahan.";
  switch (e.code) {
    case "P0001": return e.message ?? "Permintaan tidak dapat diproses.";
    case "23P01": return "Waktu bentrok dengan data lain (jadwal atau ketersediaan yang sudah ada).";
    case "42501": return "Akses ditolak.";
    case "23505": return "Data tersebut sudah ada.";
    case "23514": return "Ada isian yang tidak valid.";
    case "23503": return "Data terkait tidak ditemukan atau masih dipakai.";
    case "22P02": return "Format isian tidak valid.";
    default:
      console.error("[db-error]", e.code, e.message);
      return "Terjadi kesalahan pada server. Coba lagi.";
  }
}

/** Lempar UserError bila query Supabase mengembalikan error. */
export function must<T extends { error: Err }>(res: T): T {
  if (res.error) throw new UserError(mapError(res.error));
  return res;
}

export type Session = NonNullable<Awaited<ReturnType<typeof getSession>>>;

/** Bungkus server action: cek sesi+peran di server, tangkap error, revalidasi tampilan. */
export async function exec(roles: Role | Role[], fn: (s: Session) => Promise<string>): Promise<Result> {
  const allowed = Array.isArray(roles) ? roles : [roles];
  try {
    const s = await getSession();
    if (!s || !s.profile.is_active || !allowed.includes(s.profile.role)) return { ok: false, message: "Akses ditolak. Silakan masuk kembali." };
    const message = await fn(s);
    revalidatePath("/dashboard", "layout");
    return { ok: true, message };
  } catch (e) {
    if (e instanceof UserError) return { ok: false, message: e.message };
    console.error("[action-error]", e);
    return { ok: false, message: "Terjadi kesalahan tak terduga. Coba lagi." };
  }
}

export async function audit(s: Session, action: string, entity: string, entityId: string, detail?: unknown) {
  await s.supabase.from("audit_logs").insert({ actor_id: s.user.id, action, entity, entity_id: entityId, detail: detail ?? null });
}

/** "2026-12-21T16:00" (input datetime-local, dianggap WIB) -> ISO dengan offset. */
export function wibToIso(v: string): string {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) throw new UserError("Format tanggal/jam tidak valid.");
  return `${v}:00+07:00`;
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const num = (fd: FormData, k: string) => (fd.get(k) === null || fd.get(k) === "" ? null : Number(fd.get(k)));
