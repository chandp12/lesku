import {
  AlertCircle, BarChart3, Bell, BookOpen, CalendarClock, CalendarDays, CalendarRange, ClipboardList, CreditCard, FileText, GraduationCap,
  HelpCircle, History, LayoutDashboard, Layers, MapPinned, PlusCircle, Search, Settings, ShieldCheck, Sparkles, UserRound, Users, UsersRound, Wallet, type LucideIcon,
} from "lucide-react";
import type { Role } from "@/lib/roles";

export interface NavItem { href: string; label: string; icon: LucideIcon }

const A = "/dashboard/admin", G = "/dashboard/guru", P = "/dashboard/orang-tua";

export const navByRole: Record<Role, NavItem[]> = {
  ADMIN: [
    { href: A, label: "Dashboard", icon: LayoutDashboard },
    { href: `${A}/orang-tua`, label: "Data Orang Tua", icon: UsersRound },
    { href: `${A}/siswa`, label: "Data Siswa", icon: GraduationCap },
    { href: `${A}/guru`, label: "Data Guru", icon: Users },
    { href: `${A}/verifikasi-guru`, label: "Verifikasi Guru", icon: ShieldCheck },
    { href: `${A}/mata-pelajaran`, label: "Mata Pelajaran", icon: BookOpen },
    { href: `${A}/jenjang`, label: "Jenjang Pendidikan", icon: Layers },
    { href: `${A}/permintaan`, label: "Permintaan Les", icon: ClipboardList },
    { href: `${A}/pencocokan`, label: "Pencocokan Guru", icon: Sparkles },
    { href: `${A}/jadwal`, label: "Manajemen Jadwal", icon: CalendarRange },
    { href: `${A}/pembayaran`, label: "Pembayaran", icon: CreditCard },
    { href: `${A}/pengaduan`, label: "Pengaduan", icon: AlertCircle },
    { href: `${A}/laporan`, label: "Laporan", icon: BarChart3 },
    { href: `${A}/pengaturan`, label: "Pengaturan", icon: Settings },
  ],
  TEACHER: [
    { href: G, label: "Dashboard", icon: LayoutDashboard },
    { href: `${G}/profil`, label: "Profil Saya", icon: UserRound },
    { href: `${G}/pendidikan`, label: "Data Pendidikan", icon: GraduationCap },
    { href: `${G}/mata-pelajaran`, label: "Mata Pelajaran", icon: BookOpen },
    { href: `${G}/wilayah`, label: "Wilayah Mengajar", icon: MapPinned },
    { href: `${G}/ketersediaan`, label: "Ketersediaan", icon: CalendarClock },
    { href: `${G}/jadwal`, label: "Jadwal Mengajar", icon: CalendarDays },
    { href: `${G}/siswa`, label: "Siswa Saya", icon: Users },
    { href: `${G}/riwayat`, label: "Riwayat Pembelajaran", icon: History },
    { href: `${G}/honor`, label: "Honor dan Pembayaran", icon: Wallet },
    { href: `${G}/notifikasi`, label: "Notifikasi", icon: Bell },
    { href: `${G}/pengaturan`, label: "Pengaturan", icon: Settings },
  ],
  PARENT: [
    { href: P, label: "Dashboard", icon: LayoutDashboard },
    { href: `${P}/anak`, label: "Anak Saya", icon: UsersRound },
    { href: `${P}/anak/baru`, label: "Tambah Anak", icon: PlusCircle },
    { href: `${P}/cari-guru`, label: "Cari Guru", icon: Search },
    { href: `${P}/permintaan`, label: "Permintaan Les", icon: ClipboardList },
    { href: `${P}/jadwal`, label: "Jadwal Les", icon: CalendarDays },
    { href: `${P}/pembayaran`, label: "Pembayaran", icon: CreditCard },
    { href: `${P}/riwayat`, label: "Riwayat Pembelajaran", icon: History },
    { href: `${P}/laporan`, label: "Laporan Perkembangan", icon: FileText },
    { href: `${P}/notifikasi`, label: "Notifikasi", icon: Bell },
    { href: `${P}/bantuan`, label: "Bantuan", icon: HelpCircle },
    { href: `${P}/pengaturan`, label: "Pengaturan", icon: Settings },
  ],
};
