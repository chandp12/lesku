// Membuat akun ADMIN pertama. Jalankan SEKALI dari komputer Anda (bukan di browser):
//   node --env-file=.env.local scripts/create-admin.mjs email@anda.com "KataSandiKuat123" "Nama Admin"
import { createClient } from "@supabase/supabase-js";

const [email, password, name = "Admin LesKu"] = process.argv.slice(2);
if (!email || !password) { console.error('Pemakaian: node --env-file=.env.local scripts/create-admin.mjs <email> <password> ["Nama"]'); process.exit(1); }
if (password.length < 10) { console.error("Gunakan kata sandi minimal 10 karakter."); process.exit(1); }

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("NEXT_PUBLIC_SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY harus ada di .env.local"); process.exit(1); }

const sb = createClient(url, key, { auth: { persistSession: false } });
const { data, error } = await sb.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
if (error) { console.error("Gagal membuat user:", error.message); process.exit(1); }
const { error: e2 } = await sb.from("profiles").update({ role: "ADMIN", full_name: name }).eq("id", data.user.id);
if (e2) { console.error("User dibuat, tetapi gagal set ADMIN:", e2.message); process.exit(1); }
// Admin tidak butuh baris parents/teachers yang dibuat trigger.
await sb.from("parents").delete().eq("id", data.user.id);
console.log(`Admin dibuat: ${email}\nMasuk lewat /admin`);
