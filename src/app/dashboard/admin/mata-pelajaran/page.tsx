import { BookOpen, Plus } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel, Table } from "@/components/dashboard/ui";
import { ActionButton, ActionForm } from "@/components/dashboard/forms";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/badge";
import { Field, Input } from "@/components/ui/input";
import { saveSubject, toggleSubject } from "@/features/admin/actions";

export const metadata = { title: "Mata Pelajaran" };

export default async function Page() {
  const { supabase } = await requireRole("ADMIN");
  const { data } = await supabase.from("subjects").select("id, code, name, icon, description, is_active, teacher_subjects(teacher_id)").order("id");
  return (
    <>
      <PageHeader title="Mata Pelajaran" description="Daftar mapel yang bisa dipilih guru dan orang tua." icon={BookOpen} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel>
          <Table head={["Mapel", "Kode", "Guru pengampu", "Status", ""]}>
            {(data ?? []).map((s: any) => (
              <tr key={s.id}>
                <td><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-soft text-primary"><Icon name={s.icon} className="h-4 w-4" /></span><div><p className="font-semibold">{s.name}</p><p className="text-xs text-muted-foreground">{s.description}</p></div></div></td>
                <td className="font-mono text-xs">{s.code}</td>
                <td>{new Set(s.teacher_subjects.map((x: any) => x.teacher_id)).size}</td>
                <td><Badge tone={s.is_active ? "success" : "neutral"}>{s.is_active ? "Aktif" : "Nonaktif"}</Badge></td>
                <td><ActionButton action={toggleSubject.bind(null, s.id, !s.is_active)} variant="outline">{s.is_active ? "Nonaktifkan" : "Aktifkan"}</ActionButton></td>
              </tr>
            ))}
          </Table>
        </Panel>
        <Panel title="Tambah mata pelajaran">
          <div className="p-5"><ActionForm action={saveSubject} submit="Tambahkan" resetOnSuccess>
            <Field label="Kode" hint="2–8 huruf, contoh: SEJ"><Input name="code" required minLength={2} maxLength={8} placeholder="SEJ" /></Field>
            <Field label="Nama"><Input name="name" required minLength={3} placeholder="Sejarah" /></Field>
            <Field label="Deskripsi singkat"><Input name="description" placeholder="Sejarah Indonesia dan dunia" /></Field>
          </ActionForm></div>
          <span className="hidden"><Plus /></span>
        </Panel>
      </div>
    </>
  );
}
