-- Orang tua hanya boleh membuat permintaan berstatus NEW dan tidak boleh mengubah
-- status/penugasan/tarif sendiri (itu hak admin lewat RPC). Menghapus permintaan juga ditutup.
create or replace function guard_lesson_request() returns trigger
language plpgsql security invoker set search_path = public as $$
begin
  if auth.uid() is null or is_admin() then return new; end if; -- service role / admin
  if tg_op = 'INSERT' then
    new.status := 'NEW'; new.assigned_teacher_id := null; new.agreed_rate := null; new.cancel_reason := null;
  else
    if new.status is distinct from old.status or new.assigned_teacher_id is distinct from old.assigned_teacher_id
       or new.agreed_rate is distinct from old.agreed_rate or new.cancel_reason is distinct from old.cancel_reason
       or new.parent_id is distinct from old.parent_id or new.student_id is distinct from old.student_id then
      raise exception 'Status dan penugasan permintaan hanya dapat diubah oleh admin';
    end if;
  end if;
  return new;
end $$;
revoke all on function guard_lesson_request() from public, anon;
grant execute on function guard_lesson_request() to authenticated;
create trigger trg_guard_lesson_request before insert or update on lesson_requests for each row execute function guard_lesson_request();

drop policy requests_parent on lesson_requests;
create policy requests_parent_select on lesson_requests for select using (parent_id = auth.uid());
create policy requests_parent_insert on lesson_requests for insert with check (parent_id = auth.uid());
create policy requests_parent_update on lesson_requests for update using (parent_id = auth.uid() and status = 'NEW') with check (parent_id = auth.uid());
