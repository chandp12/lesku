# LesKu

Platform les privat: orang tua ⇄ guru mitra terverifikasi. Next.js (App Router) + TypeScript + Tailwind + Supabase.

## Lihat hasilnya (lokal)

```bash
npm install
npm run dev
# buka http://localhost:3000
```

Situs publik (beranda, keunggulan, tampilan, layanan, guru, artikel, FAQ, kontak, pilih peran masuk/daftar) **langsung jalan tanpa database**.
Login/daftar dan dashboard butuh Supabase (lihat di bawah).

## Halaman penting

| URL | Fungsi |
|---|---|
| `/` | Beranda |
| `/masuk`, `/daftar` | Pilih peran |
| `/masuk/orang-tua`, `/daftar/orang-tua` | Orang tua |
| `/masuk/guru`, `/daftar/guru` | Guru mitra |
| `/admin` | **Login admin** (tidak ditautkan di situs) → `/dashboard/admin` |

## Menghubungkan Supabase

1. Buat project di supabase.com.
2. Jalankan `supabase/migrations/0001_schema.sql` lalu `0002_functions.sql` (SQL Editor, urut).
3. Salin `.env.example` → `.env.local`, isi URL, publishable key, dan service role key.
4. Buat admin pertama (sekali saja):
   ```bash
   node --env-file=.env.local scripts/create-admin.mjs admin@email.com "KataSandiKuat123" "Nama Admin"
   ```
5. Di Supabase > Authentication > URL Configuration, tambahkan `http://localhost:3000/auth/callback` dan URL Vercel Anda.

## Deploy ke Vercel

1. vercel.com → Add New → Project → import repo `lesku`.
2. Isi Environment Variables sesuai `.env.example` (tanpa tanda kutip). `NEXT_PUBLIC_SITE_URL` = URL Vercel.
3. Deploy. Domain kustom: Settings → Domains.

## Status pengerjaan

- ✅ Situs publik, artikel, tema terang/gelap, animasi
- ✅ Login/daftar terpisah guru & orang tua, login admin `/admin`
- ✅ Skema 25 tabel, RLS, anti bentrok jadwal di database (sudah diuji pada Postgres lokal)
- ✅ Overview dashboard 3 peran (data dari database)
- ⏳ Halaman menu dashboard lainnya (tahap berikutnya; saat ini tampil "dibangun di tahap berikutnya")

Semua angka statistik/testimoni/guru di situs publik adalah **data simulasi**.
