-- LesKu — pengetatan keamanan (hasil pemeriksaan Supabase Security Advisor).

-- 1) Daftar guru publik dilayani server (service role) dengan kolom aman saja,
--    jadi view SECURITY DEFINER tidak diperlukan lagi.
drop view if exists public_teachers;

-- 2) search_path tetap untuk fungsi trigger updated_at.
alter function set_updated_at() set search_path = public;

-- 3) Cabut akses fungsi internal dari role publik.
--    Fungsi trigger tidak pernah dipanggil langsung lewat API.
revoke all on function handle_new_user() from public, anon, authenticated;
revoke all on function trg_teacher_registered() from public, anon, authenticated;
revoke all on function trg_request_created() from public, anon, authenticated;

--    RPC aplikasi: hanya untuk user yang login (setiap fungsi tetap memeriksa peran di dalamnya).
revoke all on function assign_and_schedule(uuid, uuid, integer, jsonb) from public, anon;
revoke all on function cancel_request(uuid, text) from public, anon;
revoke all on function cancel_schedule(uuid, text) from public, anon;
revoke all on function decide_schedule_change(uuid, boolean, text) from public, anon;
revoke all on function decide_teacher(uuid, teacher_status, text) from public, anon;
revoke all on function record_lesson(uuid, text, text, text, text, int, attendance_status) from public, anon;
revoke all on function request_schedule_change(uuid, timestamptz, timestamptz, text) from public, anon;
revoke all on function set_payment_status(uuid, payment_status) from public, anon;
revoke all on function set_user_role(uuid, user_role) from public, anon;
revoke all on function simulate_payment(uuid) from public, anon;
grant execute on function assign_and_schedule(uuid, uuid, integer, jsonb) to authenticated;
grant execute on function cancel_request(uuid, text) to authenticated;
grant execute on function cancel_schedule(uuid, text) to authenticated;
grant execute on function decide_schedule_change(uuid, boolean, text) to authenticated;
grant execute on function decide_teacher(uuid, teacher_status, text) to authenticated;
grant execute on function record_lesson(uuid, text, text, text, text, int, attendance_status) to authenticated;
grant execute on function request_schedule_change(uuid, timestamptz, timestamptz, text) to authenticated;
grant execute on function set_payment_status(uuid, payment_status) to authenticated;
grant execute on function set_user_role(uuid, user_role) to authenticated;
grant execute on function simulate_payment(uuid) to authenticated;

--    Helper RLS: dievaluasi oleh policy sebagai role pemanggil, jadi 'authenticated' wajib bisa menjalankannya.
--    'anon' hanya butuh is_admin() (dipakai policy tabel referensi yang dibaca publik: subjects, education_levels, reviews).
revoke all on function current_role_name() from public, anon;
revoke all on function current_teacher_status() from public, anon;
revoke all on function is_approved_teacher(uuid) from public, anon;
revoke all on function is_completed_schedule_of_parent(uuid) from public, anon;
revoke all on function is_parent_of_payment(uuid) from public, anon;
revoke all on function is_parent_of_schedule(uuid) from public, anon;
revoke all on function is_parent_of_student(uuid) from public, anon;
revoke all on function is_teacher_of_student(uuid) from public, anon;
revoke all on function owns_schedule_as_teacher(uuid) from public, anon;
grant execute on function current_role_name() to authenticated;
grant execute on function current_teacher_status() to authenticated;
grant execute on function is_approved_teacher(uuid) to authenticated;
grant execute on function is_completed_schedule_of_parent(uuid) to authenticated;
grant execute on function is_parent_of_payment(uuid) to authenticated;
grant execute on function is_parent_of_schedule(uuid) to authenticated;
grant execute on function is_parent_of_student(uuid) to authenticated;
grant execute on function is_teacher_of_student(uuid) to authenticated;
grant execute on function owns_schedule_as_teacher(uuid) to authenticated;
grant execute on function is_admin() to anon, authenticated;

-- 4) Ekstensi btree_gist dipindah dari schema public (constraint anti-bentrok tetap berfungsi).
create schema if not exists extensions;
alter extension btree_gist set schema extensions;
