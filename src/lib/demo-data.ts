// Data demonstrasi LesKu. Semua angka dan nama di sini adalah SIMULASI untuk presentasi,
// bukan data perusahaan sebenarnya. Dipakai sebagai fallback ketika database belum dikonfigurasi.

export type Level = "SD" | "SMP" | "SMA" | "SMK";

export interface DemoTeacher {
  id: string;
  name: string;
  headline: string;
  bio: string;
  education: { institution: string; degree: string; years: string }[];
  experience: { org: string; position: string; years: string }[];
  subjects: string[];
  levels: Level[];
  city: string;
  province: string;
  district: string;
  rate: number;
  method: "HOME_VISIT" | "ONLINE" | "HYBRID";
  yearsExperience: number;
  rating: number | null;
  reviewCount: number;
  available: boolean;
  hue: number;
  days: string[];
  avatarUrl?: string | null;
}

export const demoTeachers: DemoTeacher[] = [
  {
    id: "demo-rina", name: "Rina Kartika, S.Pd.", headline: "Guru Matematika SD–SMP yang sabar dan kreatif",
    bio: "Mengajar matematika dengan pendekatan visual dan permainan agar anak tidak takut angka. Berpengalaman mendampingi siswa dari remedial hingga persiapan olimpiade sekolah.",
    education: [{ institution: "Universitas Negeri Jakarta", degree: "S1 Pendidikan Matematika", years: "2013–2017" }],
    experience: [{ org: "SD Islam Al-Azhar", position: "Guru Matematika", years: "2017–2022" }, { org: "Mitra privat mandiri", position: "Guru privat", years: "2022–sekarang" }],
    subjects: ["Matematika", "IPA"], levels: ["SD", "SMP"], city: "Tangerang Selatan", province: "Banten", district: "Pamulang",
    rate: 95000, method: "HYBRID", yearsExperience: 8, rating: 4.9, reviewCount: 41, available: true, hue: 28, days: ["Sen", "Rab", "Jum", "Sab"],
  },
  {
    id: "demo-bayu", name: "Bayu Prasetyo, M.Pd.", headline: "Fisika & Matematika SMA untuk UTBK",
    bio: "Fokus pada pemahaman konsep dan latihan soal bertingkat untuk persiapan UTBK dan ujian sekolah. Materi dilengkapi ringkasan rumus dan pembahasan.",
    education: [{ institution: "Institut Teknologi Bandung", degree: "S1 Fisika", years: "2010–2014" }, { institution: "Universitas Pendidikan Indonesia", degree: "S2 Pendidikan Fisika", years: "2015–2017" }],
    experience: [{ org: "Bimbel Prestasi", position: "Tutor Fisika", years: "2014–2019" }, { org: "SMA Negeri 3 Bandung", position: "Guru Fisika", years: "2019–2024" }],
    subjects: ["Fisika", "Matematika"], levels: ["SMA"], city: "Bandung", province: "Jawa Barat", district: "Coblong",
    rate: 150000, method: "HYBRID", yearsExperience: 12, rating: 4.8, reviewCount: 63, available: true, hue: 210, days: ["Sel", "Kam", "Sab", "Min"],
  },
  {
    id: "demo-sari", name: "Sari Wulandari, S.Pd.", headline: "Bahasa Inggris dari dasar hingga percakapan",
    bio: "Membantu anak percaya diri berbicara bahasa Inggris lewat dialog harian, lagu, dan cerita. Juga melayani persiapan tes bahasa sekolah.",
    education: [{ institution: "Universitas Negeri Surabaya", degree: "S1 Pendidikan Bahasa Inggris", years: "2012–2016" }],
    experience: [{ org: "English Corner Surabaya", position: "Instruktur", years: "2016–2021" }],
    subjects: ["Bahasa Inggris", "Bahasa Indonesia"], levels: ["SD", "SMP", "SMA"], city: "Surabaya", province: "Jawa Timur", district: "Gubeng",
    rate: 110000, method: "ONLINE", yearsExperience: 9, rating: 4.9, reviewCount: 52, available: true, hue: 330, days: ["Sen", "Sel", "Kam", "Jum"],
  },
  {
    id: "demo-andi", name: "Andi Mappanyukki, S.Kom.", headline: "Mentor RPL & TKJ untuk siswa SMK",
    bio: "Praktisi pengembang web yang mengajar logika pemrograman, basis data, dan jaringan komputer dengan proyek nyata sesuai kurikulum SMK.",
    education: [{ institution: "Universitas Hasanuddin", degree: "S1 Teknik Informatika", years: "2012–2016" }],
    experience: [{ org: "Startup lokal Makassar", position: "Web Developer", years: "2016–2022" }],
    subjects: ["Informatika", "Teknik Komputer Jaringan"], levels: ["SMK", "SMA"], city: "Makassar", province: "Sulawesi Selatan", district: "Panakkukang",
    rate: 130000, method: "HYBRID", yearsExperience: 7, rating: 4.7, reviewCount: 28, available: true, hue: 160, days: ["Sen", "Rab", "Jum", "Sab"],
  },
  {
    id: "demo-dewi", name: "Dewi Lestari, S.Si.", headline: "Kimia & Biologi dengan eksperimen sederhana",
    bio: "Mengajarkan kimia dan biologi lewat contoh kehidupan sehari-hari dan eksperimen aman di rumah. Cocok untuk siswa SMP–SMA.",
    education: [{ institution: "Universitas Gadjah Mada", degree: "S1 Kimia", years: "2011–2015" }],
    experience: [{ org: "SMA Kristen Yogyakarta", position: "Guru Kimia", years: "2015–2023" }],
    subjects: ["Kimia", "Biologi", "IPA"], levels: ["SMP", "SMA"], city: "Yogyakarta", province: "DI Yogyakarta", district: "Depok",
    rate: 120000, method: "HOME_VISIT", yearsExperience: 10, rating: 4.8, reviewCount: 37, available: false, hue: 140, days: ["Sel", "Kam", "Sab"],
  },
  {
    id: "demo-hendra", name: "Hendra Gunawan, S.E.", headline: "Ekonomi & Akuntansi SMA/SMK",
    bio: "Berlatar akuntan publik, mengajar ekonomi dan akuntansi dengan studi kasus laporan keuangan nyata agar mudah dipahami.",
    education: [{ institution: "Universitas Sumatera Utara", degree: "S1 Akuntansi", years: "2009–2013" }],
    experience: [{ org: "KAP Medan", position: "Auditor", years: "2013–2019" }],
    subjects: ["Ekonomi & Akuntansi", "Matematika"], levels: ["SMA", "SMK"], city: "Medan", province: "Sumatera Utara", district: "Medan Petisah",
    rate: 105000, method: "HYBRID", yearsExperience: 6, rating: null, reviewCount: 0, available: true, hue: 45, days: ["Sen", "Rab", "Kam", "Min"],
  },
  {
    id: "demo-ayu", name: "Ayu Pratiwi, S.Pd.", headline: "Calistung & pendampingan belajar SD kelas 1–3",
    bio: "Spesialis membaca, menulis, dan berhitung untuk anak usia dini hingga SD kelas awal dengan metode bermain yang menyenangkan.",
    education: [{ institution: "Universitas Pendidikan Ganesha", degree: "S1 PGSD", years: "2014–2018" }],
    experience: [{ org: "SD Negeri 2 Denpasar", position: "Guru Kelas", years: "2018–2024" }],
    subjects: ["Bahasa Indonesia", "Matematika"], levels: ["SD"], city: "Denpasar", province: "Bali", district: "Denpasar Selatan",
    rate: 85000, method: "HOME_VISIT", yearsExperience: 6, rating: 5.0, reviewCount: 19, available: true, hue: 15, days: ["Sen", "Sel", "Rab", "Kam", "Jum"],
  },
  {
    id: "demo-fajar", name: "Fajar Nugroho, S.T.", headline: "Matematika & Fisika SMP–SMA kota Semarang",
    bio: "Insinyur yang suka mengajar. Menjelaskan konsep dengan analogi teknik dan contoh perhitungan nyata.",
    education: [{ institution: "Universitas Diponegoro", degree: "S1 Teknik Elektro", years: "2011–2015" }],
    experience: [{ org: "Bimbel Cendekia Semarang", position: "Tutor", years: "2015–2020" }],
    subjects: ["Matematika", "Fisika"], levels: ["SMP", "SMA"], city: "Semarang", province: "Jawa Tengah", district: "Tembalang",
    rate: 115000, method: "HYBRID", yearsExperience: 8, rating: 4.6, reviewCount: 24, available: true, hue: 265, days: ["Rab", "Kam", "Sab", "Min"],
  },
];

export const levelInfo: Record<Level, { name: string; grades: string; blurb: string; icon: string }> = {
  SD: { name: "SD/MI", grades: "Kelas 1–6", blurb: "Fondasi calistung, matematika dasar, dan kebiasaan belajar yang menyenangkan.", icon: "baby" },
  SMP: { name: "SMP/MTs", grades: "Kelas 7–9", blurb: "Penguatan konsep IPA, matematika, dan bahasa untuk persiapan jenjang berikutnya.", icon: "backpack" },
  SMA: { name: "SMA/MA", grades: "Kelas 10–12", blurb: "Pendalaman mapel peminatan, ujian sekolah, hingga persiapan UTBK.", icon: "graduation-cap" },
  SMK: { name: "SMK", grades: "Kelas 10–12", blurb: "Pendampingan materi produktif dan normatif sesuai kompetensi keahlian.", icon: "wrench" },
};

export const subjectList = [
  { name: "Matematika", icon: "calculator", desc: "Dari berhitung sampai kalkulus dasar" },
  { name: "IPA", icon: "flask-conical", desc: "Sains terpadu SD dan SMP" },
  { name: "Fisika", icon: "atom", desc: "Mekanika, listrik, dan gelombang" },
  { name: "Kimia", icon: "test-tube", desc: "Stoikiometri dan kimia organik" },
  { name: "Biologi", icon: "leaf", desc: "Sel, genetika, dan ekologi" },
  { name: "Bahasa Indonesia", icon: "book-open", desc: "Membaca, menulis, dan sastra" },
  { name: "Bahasa Inggris", icon: "languages", desc: "Grammar, speaking, dan tes bahasa" },
  { name: "Ekonomi & Akuntansi", icon: "chart-column", desc: "Ekonomi dan laporan keuangan" },
  { name: "Informatika", icon: "code", desc: "Logika pemrograman dan komputer" },
  { name: "Teknik Komputer Jaringan", icon: "network", desc: "Materi produktif TKJ dan RPL" },
];

export const testimonials = [
  { name: "Ibu Maya", role: "Orang tua siswa kelas 5 SD, Tangerang Selatan", quote: "Anak saya yang tadinya takut matematika sekarang minta tambah sesi. Jadwalnya rapi dan saya bisa memantau laporan setiap pertemuan." },
  { name: "Bapak Hadi", role: "Orang tua siswa kelas 11 SMA, Bandung", quote: "Proses pencocokan gurunya cepat. Guru yang dipilihkan tepat sesuai mata pelajaran dan lokasi kami, tanpa repot membandingkan satu per satu." },
  { name: "Ibu Selvi", role: "Orang tua dua anak (SMP & SD), Surabaya", quote: "Dua anak, dua guru, dua jadwal, semuanya terlihat dalam satu akun. Pembayaran dan riwayat belajar juga mudah dilacak." },
];

export const faqs = [
  { q: "Bagaimana LesKu memilih guru mitra?", a: "Setiap guru mengisi profil, riwayat pendidikan, pengalaman, dan mengunggah dokumen pendukung. Tim admin LesKu memeriksa dan menyetujui sebelum guru tampil di platform." },
  { q: "Apakah saya bisa memilih guru sendiri?", a: "Anda dapat melihat profil dan tarif guru, lalu mengajukan permintaan les. Sistem merekomendasikan guru dengan skor kecocokan tertinggi, dan admin LesKu menetapkan penugasan resmi serta jadwalnya." },
  { q: "Bisakah satu akun untuk beberapa anak?", a: "Bisa. Satu akun orang tua dapat mendaftarkan beberapa anak dengan jenjang, kelas, mata pelajaran, jadwal, dan laporan belajar masing-masing." },
  { q: "Bagaimana jika jadwal perlu diubah?", a: "Ajukan perubahan jadwal dari dashboard. Admin akan meninjau dan memastikan jadwal baru tidak bentrok sebelum disetujui." },
  { q: "Bagaimana cara pembayaran?", a: "Tagihan terbit setelah jadwal disetujui. Pada versi demonstrasi ini pembayaran bersifat simulasi dan diberi label jelas; integrasi Midtrans Sandbox disiapkan untuk tahap berikutnya." },
  { q: "Apakah alamat rumah guru dan anak aman?", a: "Alamat lengkap tidak pernah ditampilkan ke publik. Guru hanya menampilkan area layanan, dan data anak hanya dapat dilihat orang tua, guru yang ditugaskan, serta admin." },
  { q: "Apakah ada les online?", a: "Ya. Metode belajar dapat dipilih: tatap muka di rumah, online, atau gabungan keduanya sesuai ketersediaan guru." },
  { q: "Bagaimana saya memantau perkembangan anak?", a: "Setelah setiap pertemuan guru mencatat materi, kehadiran, tugas, dan evaluasi singkat. Semuanya muncul di laporan perkembangan anak pada dashboard orang tua." },
];

export const methodLabel = { HOME_VISIT: "Tatap muka", ONLINE: "Online", HYBRID: "Tatap muka & online" } as const;
