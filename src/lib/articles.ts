// Artikel edukasi LesKu (konten orisinal untuk situs statis).
export interface Article {
  slug: string; title: string; excerpt: string; category: string; readMin: number; date: string; icon: string; hue: number;
  body: { h?: string; p?: string; list?: string[] }[];
}

export const articles: Article[] = [
  {
    slug: "cara-memilih-guru-privat", title: "7 Cara Memilih Guru Privat yang Tepat untuk Anak", category: "Tips Orang Tua", readMin: 5, date: "2026-12-01", icon: "graduation-cap", hue: 210,
    excerpt: "Dari kecocokan mapel hingga gaya mengajar, ini panduan praktis agar les privat benar-benar membantu anak.",
    body: [
      { p: "Memilih guru privat bukan hanya soal siapa yang paling pintar. Guru yang tepat adalah yang cocok dengan kebutuhan, karakter, dan jadwal anak. Berikut tujuh hal yang bisa Anda periksa sebelum memutuskan." },
      { h: "1. Tentukan tujuan belajar lebih dulu", p: "Apakah anak perlu mengejar ketertinggalan, memperdalam materi, atau persiapan ujian? Tujuan yang jelas membantu Anda dan guru menyusun target yang terukur." },
      { h: "2. Cocokkan mata pelajaran dan jenjang", p: "Guru yang piawai mengajar matematika SMA belum tentu nyaman mengajar calistung. Pastikan guru berpengalaman di jenjang dan mapel yang dibutuhkan." },
      { h: "3. Periksa latar belakang dan verifikasi", list: ["Riwayat pendidikan dan pengalaman mengajar", "Dokumen pendukung yang sudah diverifikasi platform", "Ulasan dari orang tua yang benar-benar menyelesaikan les"] },
      { h: "4. Perhatikan gaya mengajar", p: "Anak visual cenderung cocok dengan penjelasan bergambar, sementara anak kinestetik butuh praktik. Tanyakan bagaimana guru menyesuaikan metode." },
      { h: "5. Cek lokasi dan ketersediaan waktu", p: "Guru yang dekat dan jadwalnya cocok akan lebih konsisten hadir. Konsistensi adalah kunci kemajuan belajar." },
      { h: "6. Bandingkan tarif secara wajar", p: "Tarif mencerminkan pengalaman dan spesialisasi, namun tarif tertinggi tidak selalu paling cocok. Cari keseimbangan antara anggaran dan kualitas." },
      { h: "7. Pantau perkembangan secara berkala", p: "Minta laporan singkat setiap pertemuan. Dengan begitu Anda bisa menilai apakah les berjalan efektif atau perlu penyesuaian." },
    ],
  },
  {
    slug: "belajar-matematika-menyenangkan", title: "Membuat Anak Suka Matematika Lewat Permainan Sehari-hari", category: "Strategi Belajar", readMin: 4, date: "2026-11-24", icon: "calculator", hue: 28,
    excerpt: "Matematika tidak harus menakutkan. Coba aktivitas sederhana ini untuk menumbuhkan rasa percaya diri anak.",
    body: [
      { p: "Banyak anak merasa matematika sulit karena belajar hanya lewat angka di buku. Padahal matematika ada di dapur, pasar, dan permainan." },
      { h: "Belanja bersama", p: "Ajak anak menghitung total belanja, membandingkan harga, atau menghitung kembalian. Konsep penjumlahan, pengurangan, dan persentase menjadi nyata." },
      { h: "Memasak sambil mengukur", p: "Resep mengajarkan pecahan, takaran, dan perbandingan secara alami. Minta anak menggandakan resep untuk melatih perkalian." },
      { h: "Permainan papan dan kartu", list: ["Ular tangga untuk berhitung maju-mundur", "Kartu angka untuk strategi dan peluang", "Teka-teki logika untuk penalaran"] },
      { h: "Rayakan proses, bukan hanya jawaban benar", p: "Pujilah usaha dan cara berpikir anak. Anak yang berani mencoba akan lebih tahan menghadapi soal yang sulit." },
    ],
  },
  {
    slug: "persiapan-utbk-sma", title: "Strategi Persiapan UTBK untuk Siswa SMA Kelas 12", category: "Persiapan Ujian", readMin: 6, date: "2026-11-15", icon: "target", hue: 265,
    excerpt: "Susun jadwal belajar, pahami pola soal, dan jaga stamina dengan strategi bertahap menuju UTBK.",
    body: [
      { p: "UTBK menguji penalaran dan penguasaan materi. Persiapan terbaik dimulai jauh hari dan dilakukan konsisten, bukan menumpuk di akhir." },
      { h: "Petakan kekuatan dan kelemahan", p: "Kerjakan tes diagnostik untuk melihat subtes yang masih lemah, lalu alokasikan waktu lebih banyak ke sana." },
      { h: "Buat jadwal mingguan realistis", list: ["Belajar konsep 3–4 kali per minggu", "Latihan soal berwaktu 2 kali per minggu", "Evaluasi kesalahan setiap akhir pekan"] },
      { h: "Latihan simulasi", p: "Biasakan mengerjakan soal dengan batas waktu agar terbiasa mengatur tempo dan tidak panik saat ujian sebenarnya." },
      { h: "Jaga kesehatan", p: "Tidur cukup, makan teratur, dan olahraga ringan meningkatkan konsentrasi. Belajar berjam-jam tanpa istirahat justru menurunkan hasil." },
      { h: "Manfaatkan pendampingan", p: "Guru privat dapat membantu membahas soal yang sulit, mengoreksi pola pikir, dan menjaga motivasi selama masa persiapan." },
    ],
  },
  {
    slug: "belajar-online-vs-tatap-muka", title: "Les Online atau Tatap Muka? Cara Menentukan yang Terbaik", category: "Tips Orang Tua", readMin: 4, date: "2026-11-05", icon: "monitor-smartphone", hue: 160,
    excerpt: "Keduanya punya kelebihan. Kenali karakter anak dan kebutuhan keluarga sebelum memilih metode belajar.",
    body: [
      { p: "Pilihan metode belajar sebaiknya mengikuti karakter anak dan situasi keluarga, bukan sekadar tren." },
      { h: "Kelebihan tatap muka", list: ["Interaksi langsung memudahkan guru membaca ekspresi anak", "Cocok untuk anak usia SD yang mudah teralihkan", "Praktik dan alat peraga lebih leluasa"] },
      { h: "Kelebihan online", list: ["Hemat waktu perjalanan", "Pilihan guru lebih luas lintas kota", "Materi dan rekaman mudah diulang"] },
      { h: "Gabungan keduanya", p: "Metode hybrid memberi fleksibilitas: tatap muka untuk materi sulit dan online untuk sesi pendek atau latihan soal." },
      { h: "Tips memilih", p: "Coba satu bulan, lalu evaluasi bersama anak dan guru. Jika fokus anak menurun, ganti metode atau durasi." },
    ],
  },
  {
    slug: "kebiasaan-belajar-mandiri", title: "Membangun Kebiasaan Belajar Mandiri Sejak SD", category: "Strategi Belajar", readMin: 5, date: "2026-10-28", icon: "sprout", hue: 140,
    excerpt: "Anak yang mandiri belajar lebih siap menghadapi jenjang berikutnya. Mulai dari rutinitas kecil di rumah.",
    body: [
      { p: "Kemandirian belajar tidak muncul tiba-tiba. Ia dibentuk lewat rutinitas dan rasa tanggung jawab yang tumbuh perlahan." },
      { h: "Tetapkan waktu dan tempat belajar", p: "Jadwal tetap dan sudut belajar yang rapi membantu otak anak masuk ke mode fokus lebih cepat." },
      { h: "Libatkan anak menyusun rencana", p: "Biarkan anak memilih urutan tugas. Rasa memiliki meningkatkan motivasi." },
      { h: "Gunakan checklist sederhana", list: ["Tulis tugas hari ini", "Centang saat selesai", "Beri waktu istirahat setiap 25–30 menit"] },
      { h: "Dampingi, jangan mengerjakan", p: "Ajukan pertanyaan pemandu seperti \"Menurutmu langkah pertama apa?\" agar anak belajar berpikir sendiri." },
    ],
  },
  {
    slug: "memilih-jurusan-smk", title: "Mendampingi Anak Menentukan Jurusan SMK yang Sesuai Minat", category: "Karier & Jenjang", readMin: 5, date: "2026-10-18", icon: "wrench", hue: 45,
    excerpt: "Jurusan SMK menentukan keterampilan yang dikuasai. Kenali minat anak dan peluang kerjanya sebelum memilih.",
    body: [
      { p: "SMK menyiapkan siswa untuk dunia kerja dengan keterampilan khusus. Karena itu pemilihan jurusan perlu dipertimbangkan matang." },
      { h: "Kenali minat dan bakat", p: "Amati aktivitas yang membuat anak betah berjam-jam. Itu petunjuk awal tentang bidang yang cocok." },
      { h: "Pelajari prospek jurusan", list: ["Teknologi informasi: RPL, TKJ, multimedia", "Bisnis dan manajemen: akuntansi, perkantoran", "Teknik: otomotif, listrik, mesin"] },
      { h: "Kunjungi sekolah dan bertanya", p: "Ikut open house, lihat bengkel atau laboratorium, dan bicara dengan alumni untuk gambaran nyata." },
      { h: "Siapkan fondasi akademik", p: "Matematika dan bahasa Inggris tetap penting di hampir semua jurusan. Pendampingan sejak SMP membantu transisi lebih mulus." },
    ],
  },
];

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
