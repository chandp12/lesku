-- LesKu — skema database utama (PostgreSQL / Supabase)
-- Jalankan lewat Supabase SQL editor, `supabase db push`, atau MCP apply_migration.

create extension if not exists btree_gist;
create extension if not exists pgcrypto;

-- ============================================================
-- ENUM
-- ============================================================
create type user_role as enum ('ADMIN', 'TEACHER', 'PARENT');
create type teacher_status as enum ('PENDING', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'SUSPENDED');
create type request_status as enum ('NEW', 'MATCHING', 'ASSIGNED', 'SCHEDULED', 'CANCELLED', 'COMPLETED');
create type schedule_status as enum ('PROPOSED', 'PUBLISHED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED');
create type payment_status as enum ('UNPAID', 'PENDING', 'PAID', 'FAILED', 'EXPIRED', 'REFUNDED');
create type learning_method as enum ('HOME_VISIT', 'ONLINE', 'HYBRID');
create type package_type as enum ('SINGLE', 'WEEKLY', 'MONTHLY');
create type change_status as enum ('PENDING', 'APPROVED', 'REJECTED');
create type complaint_status as enum ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED');
create type attendance_status as enum ('PRESENT', 'ABSENT', 'EXCUSED', 'LATE');

-- ============================================================
-- UTIL
-- ============================================================
create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ============================================================
-- 1. PROFILES (1:1 dengan auth.users)
-- ============================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role user_role not null default 'PARENT',
  full_name text not null default '',
  email text,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_profiles_updated before update on profiles for each row execute function set_updated_at();

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'ADMIN' and is_active);
$$;

create or replace function current_role_name() returns user_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid();
$$;

-- Role TIDAK pernah diambil dari input bebas: hanya PARENT atau TEACHER dari metadata pendaftaran.
-- ADMIN hanya bisa diberikan oleh admin lain / lewat SQL oleh pemilik proyek.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  r user_role := 'PARENT';
begin
  if new.raw_user_meta_data->>'role' = 'TEACHER' then r := 'TEACHER'; end if;
  insert into profiles (id, role, full_name, email, phone)
  values (new.id, r, coalesce(new.raw_user_meta_data->>'full_name', ''), new.email, new.raw_user_meta_data->>'phone');
  if r = 'PARENT' then
    insert into parents (id) values (new.id);
  else
    insert into teachers (id) values (new.id);
  end if;
  return new;
end $$;

-- ============================================================
-- 2-3. PARENTS, TEACHERS
-- ============================================================
create table parents (
  id uuid primary key references profiles(id) on delete cascade,
  address text,
  city text,
  province text,
  created_at timestamptz not null default now()
);

create table teachers (
  id uuid primary key references profiles(id) on delete cascade,
  status teacher_status not null default 'PENDING',
  headline text,
  bio text,
  hourly_rate integer not null default 0 check (hourly_rate >= 0),
  teaching_method learning_method not null default 'HYBRID',
  province text,
  city text,
  district text,
  approx_lat numeric(9,6),
  approx_lng numeric(9,6),
  service_radius_km integer not null default 10,
  years_experience integer not null default 0,
  rejection_reason text,
  document_paths text[] not null default '{}',
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_teachers_updated before update on teachers for each row execute function set_updated_at();
create index idx_teachers_status_city on teachers (status, city);

create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- 4. STUDENTS
-- ============================================================
create table education_levels (
  id serial primary key,
  code text unique not null,
  name text not null,
  grade_from int not null,
  grade_to int not null,
  sort_order int not null default 0
);

create table students (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references parents(id) on delete cascade,
  full_name text not null,
  birth_date date,
  level_id int not null references education_levels(id),
  grade int not null check (grade between 1 and 12),
  school_name text,
  special_needs text,
  notes text,
  study_address text,
  city text,
  district text,
  lat numeric(9,6),
  lng numeric(9,6),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_students_updated before update on students for each row execute function set_updated_at();
create index idx_students_parent on students (parent_id);

-- ============================================================
-- 5-6. RIWAYAT PENDIDIKAN & PENGALAMAN GURU
-- ============================================================
create table teacher_educations (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  institution text not null,
  degree text not null,
  major text,
  start_year int,
  end_year int,
  created_at timestamptz not null default now()
);
create index idx_teacher_edu on teacher_educations (teacher_id);

create table teacher_experiences (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  organization text not null,
  position text not null,
  description text,
  start_year int,
  end_year int,
  created_at timestamptz not null default now()
);
create index idx_teacher_exp on teacher_experiences (teacher_id);

-- ============================================================
-- 7-9. MAPEL, JENJANG, RELASI GURU
-- ============================================================
create table subjects (
  id serial primary key,
  code text unique not null,
  name text not null,
  icon text not null default 'book-open',
  description text,
  is_active boolean not null default true
);

create table teacher_subjects (
  teacher_id uuid not null references teachers(id) on delete cascade,
  subject_id int not null references subjects(id) on delete cascade,
  level_id int not null references education_levels(id) on delete cascade,
  primary key (teacher_id, subject_id, level_id)
);
create index idx_teacher_subjects_subject on teacher_subjects (subject_id, level_id);

-- ============================================================
-- 10-11. KETERSEDIAAN & AREA LAYANAN
-- ============================================================
create table teacher_availabilities (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  day_of_week int not null check (day_of_week between 0 and 6), -- 0 = Minggu
  start_time time not null,
  end_time time not null,
  created_at timestamptz not null default now(),
  check (end_time > start_time),
  constraint no_overlap_availability exclude using gist (
    teacher_id with =,
    day_of_week with =,
    tsrange(('2000-01-01'::date + start_time)::timestamp, ('2000-01-01'::date + end_time)::timestamp) with &&
  )
);

create table teacher_unavailable_dates (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  date date not null,
  reason text,
  unique (teacher_id, date)
);

create table teacher_service_areas (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references teachers(id) on delete cascade,
  province text not null,
  city text not null,
  district text,
  unique (teacher_id, city, district)
);

-- ============================================================
-- 12-13. PERMINTAAN LES & PENCOCOKAN
-- ============================================================
create table lesson_requests (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references parents(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  subject_id int not null references subjects(id),
  goal text,
  sessions_per_week int not null default 1 check (sessions_per_week between 1 and 7),
  duration_minutes int not null default 90 check (duration_minutes between 30 and 240),
  method learning_method not null default 'HOME_VISIT',
  package package_type not null default 'MONTHLY',
  preferred_days int[] not null default '{}',
  preferred_start time,
  preferred_end time,
  budget_max integer,
  study_address text,
  city text,
  status request_status not null default 'NEW',
  cancel_reason text,
  assigned_teacher_id uuid references teachers(id),
  agreed_rate integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_requests_updated before update on lesson_requests for each row execute function set_updated_at();
create index idx_requests_status on lesson_requests (status, created_at desc);
create index idx_requests_parent on lesson_requests (parent_id);

create table teacher_matches (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references lesson_requests(id) on delete cascade,
  teacher_id uuid not null references teachers(id) on delete cascade,
  score numeric(5,2) not null,
  breakdown jsonb not null default '{}',
  distance_km numeric(6,1),
  is_selected boolean not null default false,
  created_at timestamptz not null default now(),
  unique (request_id, teacher_id)
);

-- ============================================================
-- 14-16. JADWAL, PERUBAHAN, PAKET
-- ============================================================
create table lesson_packages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references lesson_requests(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  teacher_id uuid not null references teachers(id),
  subject_id int not null references subjects(id),
  type package_type not null,
  total_sessions int not null check (total_sessions > 0),
  duration_minutes int not null,
  rate_per_hour integer not null,
  total_amount integer not null,
  teacher_fee integer not null default 0,
  starts_on date,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index idx_packages_student on lesson_packages (student_id);
create index idx_packages_teacher on lesson_packages (teacher_id);

create table schedules (
  id uuid primary key default gen_random_uuid(),
  package_id uuid not null references lesson_packages(id) on delete cascade,
  teacher_id uuid not null references teachers(id),
  student_id uuid not null references students(id) on delete cascade,
  subject_id int not null references subjects(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  location text,
  method learning_method not null default 'HOME_VISIT',
  status schedule_status not null default 'PROPOSED',
  created_by uuid references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- Anti double-booking di level database, aman untuk permintaan bersamaan.
  constraint no_teacher_overlap exclude using gist (
    teacher_id with =, tstzrange(starts_at, ends_at) with &&
  ) where (status in ('PROPOSED', 'PUBLISHED', 'RESCHEDULED')),
  constraint no_student_overlap exclude using gist (
    student_id with =, tstzrange(starts_at, ends_at) with &&
  ) where (status in ('PROPOSED', 'PUBLISHED', 'RESCHEDULED'))
);
create trigger trg_schedules_updated before update on schedules for each row execute function set_updated_at();
create index idx_schedules_teacher_time on schedules (teacher_id, starts_at);
create index idx_schedules_student_time on schedules (student_id, starts_at);

create table schedule_changes (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null references schedules(id) on delete cascade,
  requested_by uuid not null references profiles(id),
  proposed_starts_at timestamptz not null,
  proposed_ends_at timestamptz not null,
  reason text not null,
  status change_status not null default 'PENDING',
  admin_note text,
  decided_by uuid references profiles(id),
  decided_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 17-18. PEMBAYARAN
-- ============================================================
create table payments (
  id uuid primary key default gen_random_uuid(),
  invoice_no text unique not null,
  package_id uuid not null references lesson_packages(id) on delete cascade,
  parent_id uuid not null references parents(id),
  amount integer not null check (amount >= 0),
  status payment_status not null default 'UNPAID',
  is_simulation boolean not null default true,
  provider text not null default 'DEMO',
  provider_ref text,
  paid_at timestamptz,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_payments_updated before update on payments for each row execute function set_updated_at();
create index idx_payments_parent on payments (parent_id, status);

create table payment_details (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references payments(id) on delete cascade,
  description text not null,
  quantity int not null default 1,
  unit_price integer not null,
  subtotal integer not null
);

-- ============================================================
-- 19-20. RIWAYAT BELAJAR & KEHADIRAN
-- ============================================================
create table learning_records (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null unique references schedules(id) on delete cascade,
  teacher_id uuid not null references teachers(id),
  student_id uuid not null references students(id) on delete cascade,
  topic text not null,
  notes text,
  homework text,
  evaluation text,
  progress_score int check (progress_score between 0 and 100),
  created_at timestamptz not null default now()
);
create index idx_records_student on learning_records (student_id, created_at desc);

create table student_attendances (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null unique references schedules(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  status attendance_status not null default 'PRESENT',
  note text,
  recorded_at timestamptz not null default now()
);

-- ============================================================
-- 21-25. NOTIFIKASI, PENGADUAN, ULASAN, PENGATURAN, AUDIT
-- ============================================================
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_notifications_user on notifications (user_id, is_read, created_at desc);

create table complaints (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  subject text not null,
  message text not null,
  status complaint_status not null default 'OPEN',
  admin_reply text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger trg_complaints_updated before update on complaints for each row execute function set_updated_at();

create table reviews (
  id uuid primary key default gen_random_uuid(),
  schedule_id uuid not null unique references schedules(id) on delete cascade, -- hanya les yang benar-benar selesai
  parent_id uuid not null references parents(id) on delete cascade,
  teacher_id uuid not null references teachers(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);
create index idx_reviews_teacher on reviews (teacher_id);

create table admin_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_at timestamptz not null default now()
);

create table audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);
create index idx_audit_created on audit_logs (created_at desc);

-- ============================================================
-- DATA REFERENSI
-- ============================================================
insert into education_levels (code, name, grade_from, grade_to, sort_order) values
  ('SD',  'SD/MI',   1, 6,  1),
  ('SMP', 'SMP/MTs', 7, 9,  2),
  ('SMA', 'SMA/MA',  10, 12, 3),
  ('SMK', 'SMK',     10, 12, 4);

insert into subjects (code, name, icon, description) values
  ('MTK',  'Matematika',          'calculator',   'Berhitung, aljabar, geometri hingga kalkulus dasar'),
  ('IPA',  'IPA',                 'flask-conical','Sains terpadu untuk SD dan SMP'),
  ('FIS',  'Fisika',              'atom',         'Mekanika, listrik, gelombang, dan fisika modern'),
  ('KIM',  'Kimia',               'test-tube',    'Stoikiometri, larutan, dan kimia organik'),
  ('BIO',  'Biologi',             'leaf',         'Sel, genetika, ekologi, dan tubuh manusia'),
  ('BIN',  'Bahasa Indonesia',    'book-open',    'Membaca, menulis, tata bahasa, dan sastra'),
  ('BIG',  'Bahasa Inggris',      'languages',    'Grammar, speaking, dan persiapan tes bahasa'),
  ('EKO',  'Ekonomi & Akuntansi', 'chart-column', 'Ekonomi, akuntansi dasar, dan keuangan'),
  ('INF',  'Informatika',         'code',         'Logika pemrograman dan dasar komputer'),
  ('KJK',  'Teknik Komputer Jaringan', 'network', 'Materi produktif SMK TKJ dan RPL');

insert into admin_settings (key, value, description) values
  ('matching_weights', '{"subject":25,"level":20,"location":20,"availability":20,"rate":10,"experience":5}', 'Bobot skor pencocokan guru (total 100)'),
  ('platform_fee_percent', '20', 'Persentase komisi LesKu dari tarif'),
  ('payment_mode', '"demo"', 'demo | midtrans');

-- Helper SECURITY DEFINER untuk memutus rekursi antar policy (students <-> lesson_packages <-> schedules).
create or replace function is_parent_of_student(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from students where id = sid and parent_id = auth.uid());
$$;
create or replace function is_teacher_of_student(sid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from lesson_packages where student_id = sid and teacher_id = auth.uid() and is_active);
$$;
create or replace function owns_schedule_as_teacher(sch uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from schedules where id = sch and teacher_id = auth.uid());
$$;
create or replace function is_parent_of_schedule(sch uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from schedules sc join students st on st.id = sc.student_id where sc.id = sch and st.parent_id = auth.uid());
$$;
create or replace function is_completed_schedule_of_parent(sch uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from schedules sc join students st on st.id = sc.student_id
                 where sc.id = sch and st.parent_id = auth.uid() and sc.status = 'COMPLETED');
$$;
create or replace function is_approved_teacher(tid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from teachers where id = tid and status = 'APPROVED');
$$;
create or replace function is_parent_of_payment(pid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from payments where id = pid and parent_id = auth.uid());
$$;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table profiles enable row level security;
alter table parents enable row level security;
alter table teachers enable row level security;
alter table students enable row level security;
alter table teacher_educations enable row level security;
alter table teacher_experiences enable row level security;
alter table subjects enable row level security;
alter table education_levels enable row level security;
alter table teacher_subjects enable row level security;
alter table teacher_availabilities enable row level security;
alter table teacher_unavailable_dates enable row level security;
alter table teacher_service_areas enable row level security;
alter table lesson_requests enable row level security;
alter table teacher_matches enable row level security;
alter table lesson_packages enable row level security;
alter table schedules enable row level security;
alter table schedule_changes enable row level security;
alter table payments enable row level security;
alter table payment_details enable row level security;
alter table learning_records enable row level security;
alter table student_attendances enable row level security;
alter table notifications enable row level security;
alter table complaints enable row level security;
alter table reviews enable row level security;
alter table admin_settings enable row level security;
alter table audit_logs enable row level security;

-- profiles: baca milik sendiri / admin; ubah milik sendiri TANPA mengganti role
create policy profiles_select on profiles for select using (id = auth.uid() or is_admin());
create policy profiles_update_self on profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = current_role_name());
create policy profiles_admin_all on profiles for all using (is_admin()) with check (is_admin());

-- referensi: publik baca, admin kelola
create policy subjects_read on subjects for select using (true);
create policy subjects_admin on subjects for all using (is_admin()) with check (is_admin());
create policy levels_read on education_levels for select using (true);
create policy levels_admin on education_levels for all using (is_admin()) with check (is_admin());

-- parents
create policy parents_self on parents for all using (id = auth.uid()) with check (id = auth.uid());
create policy parents_admin on parents for all using (is_admin()) with check (is_admin());

-- teachers: publik hanya melihat guru APPROVED (tanpa dokumen: gunakan view publik di bawah)
create policy teachers_self on teachers for select using (id = auth.uid());
create or replace function current_teacher_status() returns teacher_status
language sql stable security definer set search_path = public as $$
  select status from teachers where id = auth.uid();
$$;
create policy teachers_self_update on teachers for update using (id = auth.uid())
  with check (id = auth.uid() and status = current_teacher_status());
create policy teachers_admin on teachers for all using (is_admin()) with check (is_admin());

-- View publik: hanya guru disetujui, tanpa alamat lengkap / dokumen
create view public_teachers with (security_invoker = false) as
  select t.id, p.full_name, p.avatar_url, t.headline, t.bio, t.hourly_rate, t.teaching_method,
         t.province, t.city, t.district, t.approx_lat, t.approx_lng, t.years_experience,
         coalesce((select round(avg(r.rating)::numeric, 1) from reviews r where r.teacher_id = t.id), null) as rating,
         (select count(*) from reviews r where r.teacher_id = t.id) as review_count
  from teachers t join profiles p on p.id = t.id
  where t.status = 'APPROVED' and p.is_active;
grant select on public_teachers to anon, authenticated;

-- data pendukung guru: terbaca untuk guru APPROVED (profil publik) atau milik sendiri / admin
create policy t_edu_read on teacher_educations for select using (
  teacher_id = auth.uid() or is_admin() or is_approved_teacher(teacher_id));
create policy t_edu_write on teacher_educations for all using (teacher_id = auth.uid() or is_admin())
  with check (teacher_id = auth.uid() or is_admin());
create policy t_exp_read on teacher_experiences for select using (
  teacher_id = auth.uid() or is_admin() or is_approved_teacher(teacher_id));
create policy t_exp_write on teacher_experiences for all using (teacher_id = auth.uid() or is_admin())
  with check (teacher_id = auth.uid() or is_admin());
create policy t_sub_read on teacher_subjects for select using (
  teacher_id = auth.uid() or is_admin() or is_approved_teacher(teacher_id));
create policy t_sub_write on teacher_subjects for all using (teacher_id = auth.uid() or is_admin())
  with check (teacher_id = auth.uid() or is_admin());
create policy t_av_read on teacher_availabilities for select using (
  teacher_id = auth.uid() or is_admin() or is_approved_teacher(teacher_id));
create policy t_av_write on teacher_availabilities for all using (teacher_id = auth.uid() or is_admin())
  with check (teacher_id = auth.uid() or is_admin());
create policy t_ud_rw on teacher_unavailable_dates for all using (teacher_id = auth.uid() or is_admin())
  with check (teacher_id = auth.uid() or is_admin());
create policy t_sa_read on teacher_service_areas for select using (
  teacher_id = auth.uid() or is_admin() or is_approved_teacher(teacher_id));
create policy t_sa_write on teacher_service_areas for all using (teacher_id = auth.uid() or is_admin())
  with check (teacher_id = auth.uid() or is_admin());

-- students: orang tua hanya anaknya; guru hanya siswa yang ditugaskan; admin semua
create policy students_parent on students for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy students_admin on students for all using (is_admin()) with check (is_admin());
create policy students_teacher on students for select using (is_teacher_of_student(id));

-- lesson_requests
create policy requests_parent on lesson_requests for all using (parent_id = auth.uid()) with check (parent_id = auth.uid());
create policy requests_admin on lesson_requests for all using (is_admin()) with check (is_admin());

-- teacher_matches: hanya admin
create policy matches_admin on teacher_matches for all using (is_admin()) with check (is_admin());

-- lesson_packages
create policy packages_admin on lesson_packages for all using (is_admin()) with check (is_admin());
create policy packages_teacher on lesson_packages for select using (teacher_id = auth.uid());
create policy packages_parent on lesson_packages for select using (is_parent_of_student(student_id));

-- schedules: jadwal resmi hanya terlihat bagi pihak terkait setelah PUBLISHED
create policy schedules_admin on schedules for all using (is_admin()) with check (is_admin());
create policy schedules_teacher on schedules for select using (teacher_id = auth.uid() and status <> 'PROPOSED');
create policy schedules_parent on schedules for select using (status <> 'PROPOSED' and is_parent_of_student(student_id));

create policy changes_admin on schedule_changes for all using (is_admin()) with check (is_admin());
create policy changes_owner_read on schedule_changes for select using (requested_by = auth.uid());
create policy changes_owner_insert on schedule_changes for insert with check (requested_by = auth.uid());

-- payments: orang tua melihat tagihannya; status hanya diubah admin/server (service role)
create policy payments_admin on payments for all using (is_admin()) with check (is_admin());
create policy payments_parent on payments for select using (parent_id = auth.uid());
create policy pay_details_admin on payment_details for all using (is_admin()) with check (is_admin());
create policy pay_details_parent on payment_details for select using (is_parent_of_payment(payment_id));

-- learning records & kehadiran
create policy records_admin on learning_records for all using (is_admin()) with check (is_admin());
create policy records_teacher on learning_records for all using (teacher_id = auth.uid())
  with check (teacher_id = auth.uid() and owns_schedule_as_teacher(schedule_id));
create policy records_parent on learning_records for select using (is_parent_of_student(student_id));
create policy attend_admin on student_attendances for all using (is_admin()) with check (is_admin());
create policy attend_teacher on student_attendances for all using (owns_schedule_as_teacher(schedule_id))
  with check (owns_schedule_as_teacher(schedule_id));
create policy attend_parent on student_attendances for select using (is_parent_of_student(student_id));

-- notifikasi
create policy notif_own_read on notifications for select using (user_id = auth.uid());
create policy notif_own_update on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notif_admin on notifications for all using (is_admin()) with check (is_admin());

-- pengaduan
create policy complaints_own on complaints for select using (user_id = auth.uid());
create policy complaints_insert on complaints for insert with check (user_id = auth.uid());
create policy complaints_admin on complaints for all using (is_admin()) with check (is_admin());

-- ulasan: publik hanya membaca; hanya orang tua dari les yang selesai yang boleh menulis
create policy reviews_read on reviews for select using (true);
create policy reviews_insert on reviews for insert with check (parent_id = auth.uid() and is_completed_schedule_of_parent(schedule_id));
create policy reviews_admin on reviews for all using (is_admin()) with check (is_admin());

-- pengaturan & audit
create policy settings_read on admin_settings for select using (is_admin());
create policy settings_admin on admin_settings for all using (is_admin()) with check (is_admin());
create policy audit_admin on audit_logs for select using (is_admin());
create policy audit_insert on audit_logs for insert with check (actor_id = auth.uid());

-- ============================================================
-- STORAGE (bucket privat untuk dokumen guru, publik untuk avatar)
-- ============================================================
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('teacher-documents', 'teacher-documents', false) on conflict do nothing;

create policy avatars_read on storage.objects for select using (bucket_id = 'avatars');
create policy avatars_write on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy avatars_update on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy docs_owner_read on storage.objects for select to authenticated
  using (bucket_id = 'teacher-documents' and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));
create policy docs_owner_write on storage.objects for insert to authenticated
  with check (bucket_id = 'teacher-documents' and (storage.foldername(name))[1] = auth.uid()::text);
