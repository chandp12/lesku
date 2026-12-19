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
2. Jalankan migrasi **berurutan** di SQL Editor: `0001_schema.sql`, `0002_functions.sql`, `0003_hardening.sql`, `0004_request_guard.sql`, `0005_tighten_inserts.sql`.
3. Salin `.env.example` → `.env.local`, isi URL, publishable key, dan service role key.
4. Buat admin pertama (pilih salah satu, sekali saja):
   - Node: `node --env-file=.env.local scripts/create-admin.mjs admin@email.com "KataSandiKuat123" "Nama Admin"`
   - Tanpa Node: ikuti `supabase/make-admin.sql`.
5. Supabase > Authentication > URL Configuration: **Site URL** = URL Vercel; **Redirect URLs** = `https://DOMAIN-VERCEL/auth/callback` dan `http://localhost:3000/auth/callback`.
6. Masuk admin di `/admin`.

## Deploy ke Vercel

1. vercel.com → Add New → Project → import repo `lesku`.
2. Isi Environment Variables sesuai `.env.example` (tanpa tanda kutip). `NEXT_PUBLIC_SITE_URL` = URL Vercel. `SUPABASE_SERVICE_ROLE_KEY` wajib (dipakai server untuk daftar guru publik). Setelah mengubah env, lakukan Redeploy.
3. Setiap `git push` ke `main` otomatis dideploy.

## Status pengerjaan

- ✅ Situs publik, artikel, tema terang/gelap, animasi
- ✅ Login/daftar terpisah guru & orang tua, login admin `/admin`
- ✅ Skema 25 tabel, RLS, anti bentrok jadwal di database
- ✅ Dashboard Admin (14 menu), Guru (12 menu), Orang Tua (12 menu)
- ✅ Pencocokan guru berbobot + penjadwalan bebas bentrok
- 🧪 Pembayaran: **mode simulasi** (tanpa uang sungguhan). Midtrans belum dihubungkan.
- ⏳ Email (Resend) belum dikonfigurasi; Prisma tidak dipakai (migrasi SQL Supabase adalah sumber kebenaran skema).

Semua angka statistik/testimoni/guru di situs publik adalah **data simulasi** (berlabel).
