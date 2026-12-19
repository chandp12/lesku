-- Cara membuat akun ADMIN tanpa Node.js.
-- 1) Supabase Dashboard > Authentication > Users > Add user > Create new user
--    isi email + kata sandi kuat, centang "Auto Confirm User".
-- 2) Jalankan SQL di bawah ini di SQL Editor (ganti emailnya).
do $$
declare uid uuid;
begin
  select id into uid from auth.users where email = 'GANTI_DENGAN_EMAIL_ADMIN@contoh.com';
  if uid is null then raise exception 'User dengan email itu belum dibuat di Authentication > Users'; end if;
  update public.profiles set role = 'ADMIN', is_active = true, full_name = coalesce(nullif(full_name, ''), 'Admin LesKu') where id = uid;
  delete from public.parents where id = uid;  -- baris orang tua otomatis tidak diperlukan untuk admin
end $$;
-- Setelah itu masuk di  https://lesku-ten.vercel.app/admin
