import { GraduationCap, ShieldCheck, UsersRound } from "lucide-react";

export function RoleChip({ role }: { role: "PARENT" | "TEACHER" | "ADMIN" }) {
  const m = { PARENT: [UsersRound, "Orang Tua Siswa", "bg-soft text-primary"], TEACHER: [GraduationCap, "Guru Mitra", "bg-orange-500/15 text-accent"], ADMIN: [ShieldCheck, "Admin LesKu", "bg-slate-900 text-white"] } as const;
  const [I, t, c] = m[role];
  return <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold ${c}`}><I className="h-4 w-4" />{t}</span>;
}
