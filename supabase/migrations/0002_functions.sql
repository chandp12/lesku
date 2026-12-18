-- LesKu — fungsi operasional transaksional (RPC). Semua SECURITY DEFINER dan memeriksa otorisasi sendiri.

-- ------------------------------------------------------------
-- Helper
-- ------------------------------------------------------------
create or replace function log_audit(p_action text, p_entity text, p_entity_id text, p_detail jsonb default null)
returns void language sql security definer set search_path = public as $$
  insert into audit_logs (actor_id, action, entity, entity_id, detail) values (auth.uid(), p_action, p_entity, p_entity_id, p_detail);
$$;

create or replace function notify(p_user uuid, p_type text, p_title text, p_body text default null, p_link text default null)
returns void language sql security definer set search_path = public as $$
  insert into notifications (user_id, type, title, body, link) values (p_user, p_type, p_title, p_body, p_link);
$$;

revoke all on function log_audit(text, text, text, jsonb) from public, anon, authenticated;
revoke all on function notify(uuid, text, text, text, text) from public, anon, authenticated;

-- Notifikasi ke semua admin ketika guru mendaftar / permintaan baru masuk.
create or replace function notify_admins(p_type text, p_title text, p_body text default null, p_link text default null)
returns void language sql security definer set search_path = public as $$
  insert into notifications (user_id, type, title, body, link)
  select id, p_type, p_title, p_body, p_link from profiles where role = 'ADMIN' and is_active;
$$;
revoke all on function notify_admins(text, text, text, text) from public, anon, authenticated;

-- ------------------------------------------------------------
-- Pemberian hak akses (hanya admin)
-- ------------------------------------------------------------
create or replace function set_user_role(p_user uuid, p_role user_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Hanya admin yang dapat mengubah role' using errcode = '42501'; end if;
  if p_user = auth.uid() then raise exception 'Tidak dapat mengubah role akun sendiri' using errcode = '42501'; end if;
  update profiles set role = p_role where id = p_user;
  perform log_audit('role.changed', 'profiles', p_user::text, jsonb_build_object('role', p_role));
end $$;
grant execute on function set_user_role(uuid, user_role) to authenticated;

-- ------------------------------------------------------------
-- Verifikasi guru
-- ------------------------------------------------------------
create or replace function decide_teacher(p_teacher uuid, p_status teacher_status, p_reason text default null)
returns void language plpgsql security definer set search_path = public as $$
declare t_name text;
begin
  if not is_admin() then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  if p_status = 'REJECTED' and coalesce(btrim(p_reason), '') = '' then
    raise exception 'Alasan penolakan wajib diisi';
  end if;
  update teachers set status = p_status,
    rejection_reason = case when p_status = 'REJECTED' then p_reason else null end,
    verified_at = case when p_status = 'APPROVED' then now() else verified_at end
  where id = p_teacher;
  select full_name into t_name from profiles where id = p_teacher;
  perform notify(p_teacher, 'teacher.status',
    case p_status when 'APPROVED' then 'Pendaftaran Anda disetujui'
                  when 'REJECTED' then 'Pendaftaran Anda ditolak'
                  when 'SUSPENDED' then 'Akun Anda ditangguhkan'
                  when 'UNDER_REVIEW' then 'Dokumen Anda sedang ditinjau'
                  else 'Status akun diperbarui' end,
    p_reason, '/dashboard/guru');
  perform log_audit('teacher.' || lower(p_status::text), 'teachers', p_teacher::text, jsonb_build_object('reason', p_reason, 'name', t_name));
end $$;
grant execute on function decide_teacher(uuid, teacher_status, text) to authenticated;

-- ------------------------------------------------------------
-- Penugasan + jadwal + tagihan secara atomik (anti double-booking)
-- p_slots: [{"start":"2026-12-21T16:00:00+07:00","end":"2026-12-21T17:30:00+07:00"}, ...]
-- ------------------------------------------------------------
create or replace function assign_and_schedule(p_request uuid, p_teacher uuid, p_rate integer, p_slots jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  r lesson_requests%rowtype;
  tch teachers%rowtype;
  slot jsonb;
  s_start timestamptz; s_end timestamptz;
  n int; minutes int; amount int; fee_pct numeric; pkg uuid; inv text; pay uuid;
  dow int; tstart time; tend time; loc text;
begin
  if not is_admin() then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  select * into r from lesson_requests where id = p_request for update;
  if not found then raise exception 'Permintaan tidak ditemukan'; end if;
  if r.status in ('CANCELLED', 'COMPLETED', 'SCHEDULED') then raise exception 'Permintaan sudah berstatus %', r.status; end if;

  select * into tch from teachers where id = p_teacher for update;
  if not found or tch.status <> 'APPROVED' then raise exception 'Guru belum disetujui atau tidak aktif'; end if;
  if not exists (select 1 from teacher_subjects ts join students st on st.id = r.student_id
                 join education_levels el on el.id = st.level_id
                 where ts.teacher_id = p_teacher and ts.subject_id = r.subject_id and ts.level_id = st.level_id) then
    raise exception 'Guru tidak menguasai mapel/jenjang yang diminta';
  end if;

  n := coalesce(jsonb_array_length(p_slots), 0);
  if n = 0 then raise exception 'Minimal satu slot jadwal'; end if;
  if p_rate < 0 then raise exception 'Tarif tidak valid'; end if;
  minutes := r.duration_minutes;

  select coalesce((value #>> '{}')::numeric, 20) into fee_pct from admin_settings where key = 'platform_fee_percent';
  amount := round(p_rate::numeric * minutes / 60 * n);

  insert into lesson_packages (request_id, student_id, teacher_id, subject_id, type, total_sessions, duration_minutes,
                               rate_per_hour, total_amount, teacher_fee, starts_on)
  values (r.id, r.student_id, p_teacher, r.subject_id, r.package, n, minutes, p_rate, amount,
          round(amount * (1 - coalesce(fee_pct, 20) / 100)), (p_slots->0->>'start')::timestamptz::date)
  returning id into pkg;

  loc := coalesce(r.study_address, (select study_address from students where id = r.student_id));

  for slot in select * from jsonb_array_elements(p_slots) loop
    s_start := (slot->>'start')::timestamptz;
    s_end := (slot->>'end')::timestamptz;
    if s_end <= s_start then raise exception 'Slot tidak valid'; end if;
    if s_start < now() then raise exception 'Slot berada di masa lalu'; end if;

    dow := extract(dow from s_start at time zone 'Asia/Jakarta');
    tstart := (s_start at time zone 'Asia/Jakarta')::time;
    tend := (s_end at time zone 'Asia/Jakarta')::time;
    if not exists (select 1 from teacher_availabilities a where a.teacher_id = p_teacher and a.day_of_week = dow
                   and a.start_time <= tstart and a.end_time >= tend) then
      raise exception 'Slot % di luar ketersediaan guru', to_char(s_start at time zone 'Asia/Jakarta', 'DD Mon HH24:MI');
    end if;
    if exists (select 1 from teacher_unavailable_dates u where u.teacher_id = p_teacher
               and u.date = (s_start at time zone 'Asia/Jakarta')::date) then
      raise exception 'Guru tidak tersedia pada tanggal %', (s_start at time zone 'Asia/Jakarta')::date;
    end if;

    -- Bentrok ditolak oleh exclusion constraint (SQLSTATE 23P01) pada guru maupun siswa.
    insert into schedules (package_id, teacher_id, student_id, subject_id, starts_at, ends_at, location, method, status, created_by)
    values (pkg, p_teacher, r.student_id, r.subject_id, s_start, s_end, loc, r.method, 'PUBLISHED', auth.uid());
  end loop;

  inv := 'INV-' || to_char(now() at time zone 'Asia/Jakarta', 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  insert into payments (invoice_no, package_id, parent_id, amount, status, is_simulation, provider, due_at)
  values (inv, pkg, r.parent_id, amount, 'UNPAID',
          coalesce((select (value #>> '{}') from admin_settings where key = 'payment_mode'), 'demo') = 'demo',
          case when coalesce((select (value #>> '{}') from admin_settings where key = 'payment_mode'), 'demo') = 'demo' then 'DEMO' else 'MIDTRANS' end,
          now() + interval '3 days')
  returning id into pay;
  insert into payment_details (payment_id, description, quantity, unit_price, subtotal)
  values (pay, 'Les ' || (select name from subjects where id = r.subject_id) || ' (' || minutes || ' menit/pertemuan)', n,
          round(p_rate::numeric * minutes / 60), amount);

  update lesson_requests set status = 'SCHEDULED', assigned_teacher_id = p_teacher, agreed_rate = p_rate where id = r.id;
  update teacher_matches set is_selected = (teacher_id = p_teacher) where request_id = r.id;

  perform notify(r.parent_id, 'schedule.published', 'Jadwal les baru telah terbit',
    n || ' pertemuan dijadwalkan. Silakan selesaikan tagihan.', '/dashboard/orang-tua/jadwal');
  perform notify(r.parent_id, 'payment.invoice', 'Tagihan baru ' || inv, 'Total ' || amount || ' rupiah', '/dashboard/orang-tua/pembayaran');
  perform notify(p_teacher, 'assignment.new', 'Penugasan baru', n || ' pertemuan telah dijadwalkan untuk Anda.', '/dashboard/guru/jadwal');
  perform log_audit('request.assigned', 'lesson_requests', r.id::text, jsonb_build_object('teacher', p_teacher, 'sessions', n, 'amount', amount));
  return pkg;
exception when exclusion_violation then
  raise exception 'Jadwal bentrok: guru atau siswa sudah memiliki jadwal pada waktu tersebut' using errcode = '23P01';
end $$;
grant execute on function assign_and_schedule(uuid, uuid, integer, jsonb) to authenticated;

-- ------------------------------------------------------------
-- Pembatalan permintaan / jadwal
-- ------------------------------------------------------------
create or replace function cancel_request(p_request uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare r lesson_requests%rowtype;
begin
  if not is_admin() then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  if coalesce(btrim(p_reason), '') = '' then raise exception 'Alasan pembatalan wajib diisi'; end if;
  update lesson_requests set status = 'CANCELLED', cancel_reason = p_reason where id = p_request and status not in ('COMPLETED','CANCELLED') returning * into r;
  if not found then raise exception 'Permintaan tidak dapat dibatalkan'; end if;
  perform notify(r.parent_id, 'request.cancelled', 'Permintaan les dibatalkan', p_reason, '/dashboard/orang-tua/permintaan');
  perform log_audit('request.cancelled', 'lesson_requests', p_request::text, jsonb_build_object('reason', p_reason));
end $$;
grant execute on function cancel_request(uuid, text) to authenticated;

create or replace function cancel_schedule(p_schedule uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare s schedules%rowtype; par uuid;
begin
  if not is_admin() then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  update schedules set status = 'CANCELLED' where id = p_schedule and status in ('PROPOSED','PUBLISHED','RESCHEDULED') returning * into s;
  if not found then raise exception 'Jadwal tidak dapat dibatalkan'; end if;
  select parent_id into par from students where id = s.student_id;
  perform notify(par, 'schedule.cancelled', 'Jadwal dibatalkan', coalesce(p_reason, ''), '/dashboard/orang-tua/jadwal');
  perform notify(s.teacher_id, 'schedule.cancelled', 'Jadwal dibatalkan', coalesce(p_reason, ''), '/dashboard/guru/jadwal');
  perform log_audit('schedule.cancelled', 'schedules', p_schedule::text, jsonb_build_object('reason', p_reason));
end $$;
grant execute on function cancel_schedule(uuid, text) to authenticated;

-- ------------------------------------------------------------
-- Pengajuan & keputusan perubahan jadwal
-- ------------------------------------------------------------
create or replace function request_schedule_change(p_schedule uuid, p_start timestamptz, p_end timestamptz, p_reason text)
returns uuid language plpgsql security definer set search_path = public as $$
declare s schedules%rowtype; ok boolean; cid uuid;
begin
  select * into s from schedules where id = p_schedule and status = 'PUBLISHED';
  if not found then raise exception 'Jadwal tidak ditemukan'; end if;
  ok := s.teacher_id = auth.uid() or exists (select 1 from students st where st.id = s.student_id and st.parent_id = auth.uid());
  if not ok then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  if p_end <= p_start or p_start < now() then raise exception 'Waktu usulan tidak valid'; end if;
  if coalesce(btrim(p_reason), '') = '' then raise exception 'Alasan wajib diisi'; end if;
  insert into schedule_changes (schedule_id, requested_by, proposed_starts_at, proposed_ends_at, reason)
  values (p_schedule, auth.uid(), p_start, p_end, p_reason) returning id into cid;
  perform notify_admins('schedule.change_requested', 'Pengajuan perubahan jadwal', p_reason, '/dashboard/admin/jadwal');
  return cid;
end $$;
grant execute on function request_schedule_change(uuid, timestamptz, timestamptz, text) to authenticated;

create or replace function decide_schedule_change(p_change uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare c schedule_changes%rowtype; s schedules%rowtype; par uuid;
begin
  if not is_admin() then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  select * into c from schedule_changes where id = p_change and status = 'PENDING' for update;
  if not found then raise exception 'Pengajuan tidak ditemukan'; end if;
  select * into s from schedules where id = c.schedule_id;
  if p_approve then
    update schedules set starts_at = c.proposed_starts_at, ends_at = c.proposed_ends_at where id = s.id;
  end if;
  update schedule_changes set status = case when p_approve then 'APPROVED' else 'REJECTED' end::change_status,
    admin_note = p_note, decided_by = auth.uid(), decided_at = now() where id = p_change;
  select parent_id into par from students where id = s.student_id;
  perform notify(par, 'schedule.changed', case when p_approve then 'Perubahan jadwal disetujui' else 'Perubahan jadwal ditolak' end, p_note, '/dashboard/orang-tua/jadwal');
  perform notify(s.teacher_id, 'schedule.changed', case when p_approve then 'Perubahan jadwal disetujui' else 'Perubahan jadwal ditolak' end, p_note, '/dashboard/guru/jadwal');
  perform log_audit('schedule_change.' || case when p_approve then 'approved' else 'rejected' end, 'schedule_changes', p_change::text, null);
exception when exclusion_violation then
  raise exception 'Waktu usulan bentrok dengan jadwal lain' using errcode = '23P01';
end $$;
grant execute on function decide_schedule_change(uuid, boolean, text) to authenticated;

-- ------------------------------------------------------------
-- Pembayaran
-- ------------------------------------------------------------
create or replace function simulate_payment(p_payment uuid)
returns void language plpgsql security definer set search_path = public as $$
declare p payments%rowtype; mode text;
begin
  select * into p from payments where id = p_payment for update;
  if not found then raise exception 'Tagihan tidak ditemukan'; end if;
  if not (p.parent_id = auth.uid() or is_admin()) then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  select (value #>> '{}') into mode from admin_settings where key = 'payment_mode';
  if coalesce(mode, 'demo') <> 'demo' then raise exception 'Pembayaran simulasi dinonaktifkan'; end if;
  if p.status not in ('UNPAID', 'PENDING', 'FAILED') then raise exception 'Tagihan berstatus %', p.status; end if;
  update payments set status = 'PAID', paid_at = now(), is_simulation = true, provider = 'DEMO' where id = p_payment;
  perform notify(p.parent_id, 'payment.paid', 'Pembayaran simulasi berhasil', p.invoice_no || ' (SIMULASI, bukan pembayaran sungguhan)', '/dashboard/orang-tua/pembayaran');
  perform log_audit('payment.simulated', 'payments', p_payment::text, null);
end $$;
grant execute on function simulate_payment(uuid) to authenticated;

create or replace function set_payment_status(p_payment uuid, p_status payment_status)
returns void language plpgsql security definer set search_path = public as $$
declare p payments%rowtype;
begin
  if not is_admin() then raise exception 'Akses ditolak' using errcode = '42501'; end if;
  update payments set status = p_status, paid_at = case when p_status = 'PAID' then coalesce(paid_at, now()) else paid_at end
  where id = p_payment returning * into p;
  if not found then raise exception 'Tagihan tidak ditemukan'; end if;
  perform notify(p.parent_id, 'payment.status', 'Status tagihan ' || p.invoice_no || ': ' || p_status, null, '/dashboard/orang-tua/pembayaran');
  perform log_audit('payment.status', 'payments', p_payment::text, jsonb_build_object('status', p_status));
end $$;
grant execute on function set_payment_status(uuid, payment_status) to authenticated;

-- ------------------------------------------------------------
-- Pencatatan pembelajaran oleh guru yang ditugaskan
-- ------------------------------------------------------------
create or replace function record_lesson(p_schedule uuid, p_topic text, p_notes text, p_homework text, p_evaluation text,
                                         p_score int, p_attendance attendance_status)
returns void language plpgsql security definer set search_path = public as $$
declare s schedules%rowtype; par uuid;
begin
  select * into s from schedules where id = p_schedule and teacher_id = auth.uid() and status = 'PUBLISHED';
  if not found then raise exception 'Jadwal tidak ditemukan atau bukan milik Anda' using errcode = '42501'; end if;
  if s.starts_at > now() then raise exception 'Pertemuan belum berlangsung'; end if;
  if coalesce(btrim(p_topic), '') = '' then raise exception 'Materi wajib diisi'; end if;
  insert into learning_records (schedule_id, teacher_id, student_id, topic, notes, homework, evaluation, progress_score)
  values (p_schedule, auth.uid(), s.student_id, p_topic, p_notes, p_homework, p_evaluation, p_score);
  insert into student_attendances (schedule_id, student_id, status) values (p_schedule, s.student_id, p_attendance);
  update schedules set status = 'COMPLETED' where id = p_schedule;
  select parent_id into par from students where id = s.student_id;
  perform notify(par, 'learning.recorded', 'Laporan belajar baru', p_topic, '/dashboard/orang-tua/laporan');
end $$;
grant execute on function record_lesson(uuid, text, text, text, text, int, attendance_status) to authenticated;

-- Pengingat dasar (dapat dijadwalkan lewat pg_cron / Vercel Cron)
create or replace function send_lesson_reminders()
returns int language plpgsql security definer set search_path = public as $$
declare n int := 0; s record;
begin
  for s in select sc.id, sc.teacher_id, sc.starts_at, st.parent_id, st.full_name from schedules sc join students st on st.id = sc.student_id
           where sc.status = 'PUBLISHED' and sc.starts_at between now() and now() + interval '24 hours'
           and not exists (select 1 from notifications n2 where n2.type = 'lesson.reminder' and n2.link = '/dashboard?reminder=' || sc.id) loop
    insert into notifications (user_id, type, title, body, link)
    values (s.parent_id, 'lesson.reminder', 'Pengingat les ' || s.full_name, to_char(s.starts_at at time zone 'Asia/Jakarta', 'DD Mon HH24:MI') || ' WIB', '/dashboard?reminder=' || s.id),
           (s.teacher_id, 'lesson.reminder', 'Pengingat mengajar ' || s.full_name, to_char(s.starts_at at time zone 'Asia/Jakarta', 'DD Mon HH24:MI') || ' WIB', '/dashboard?reminder=' || s.id);
    n := n + 2;
  end loop;
  return n;
end $$;
revoke all on function send_lesson_reminders() from public, anon, authenticated;

-- Notifikasi otomatis ketika guru baru mendaftar & permintaan les baru masuk
create or replace function trg_teacher_registered() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform notify_admins('teacher.registered', 'Pendaftaran guru baru', (select full_name from profiles where id = new.id), '/dashboard/admin/verifikasi-guru');
  return new;
end $$;
create trigger on_teacher_registered after insert on teachers for each row execute function trg_teacher_registered();

create or replace function trg_request_created() returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform notify_admins('request.new', 'Permintaan les baru', null, '/dashboard/admin/permintaan');
  return new;
end $$;
create trigger on_request_created after insert on lesson_requests for each row execute function trg_request_created();
