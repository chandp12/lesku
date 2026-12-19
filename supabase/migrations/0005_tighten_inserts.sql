-- Pengaju tidak boleh menyisipkan pengajuan yang sudah "disetujui", atau pengaduan yang sudah "dibalas".
drop policy changes_owner_insert on schedule_changes;
create policy changes_owner_insert on schedule_changes for insert
  with check (requested_by = auth.uid() and status = 'PENDING' and decided_by is null and admin_note is null);

drop policy complaints_insert on complaints;
create policy complaints_insert on complaints for insert
  with check (user_id = auth.uid() and status = 'OPEN' and admin_reply is null);

-- Pengguna hanya boleh mengubah penanda dibaca pada notifikasinya, bukan isinya.
revoke update on notifications from authenticated;
grant update (is_read) on notifications to authenticated;
