type Tone = "neutral" | "primary" | "accent" | "success" | "warning" | "danger";
const map: Record<string, [string, Tone]> = {
  // teacher
  PENDING: ["Menunggu", "warning"], UNDER_REVIEW: ["Ditinjau", "primary"], APPROVED: ["Disetujui", "success"], REJECTED: ["Ditolak", "danger"], SUSPENDED: ["Ditangguhkan", "danger"],
  // request
  NEW: ["Baru", "accent"], MATCHING: ["Pencocokan", "primary"], ASSIGNED: ["Ditugaskan", "primary"], SCHEDULED: ["Terjadwal", "success"], CANCELLED: ["Dibatalkan", "danger"], COMPLETED: ["Selesai", "success"],
  // schedule
  PROPOSED: ["Usulan", "warning"], PUBLISHED: ["Resmi", "success"], RESCHEDULED: ["Dijadwal ulang", "primary"],
  // payment
  UNPAID: ["Belum dibayar", "warning"], PAID: ["Lunas", "success"], FAILED: ["Gagal", "danger"], EXPIRED: ["Kedaluwarsa", "neutral"], REFUNDED: ["Dikembalikan", "neutral"],
  // complaint
  OPEN: ["Terbuka", "warning"], IN_PROGRESS: ["Diproses", "primary"], RESOLVED: ["Selesai", "success"], CLOSED: ["Ditutup", "neutral"],
  // attendance
  PRESENT: ["Hadir", "success"], ABSENT: ["Tidak hadir", "danger"], EXCUSED: ["Izin", "warning"], LATE: ["Terlambat", "warning"],
};
export function statusInfo(s: string): { label: string; tone: Tone } {
  const [label, tone] = map[s] ?? [s, "neutral" as Tone];
  return { label, tone };
}

export const methodText = { HOME_VISIT: "Tatap muka", ONLINE: "Online", HYBRID: "Tatap muka & online" } as Record<string, string>;
export const packageText = { SINGLE: "Satu pertemuan", WEEKLY: "Mingguan", MONTHLY: "Bulanan" } as Record<string, string>;
export const dayName = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export const dayShort = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
