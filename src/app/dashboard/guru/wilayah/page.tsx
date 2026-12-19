import { MapPinned, Trash2 } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { ActionButton, ActionForm } from "@/components/dashboard/forms";
import { Empty, Grid2 } from "@/components/dashboard/bits";
import { Field, Input } from "@/components/ui/input";
import { addServiceArea, deleteServiceArea } from "@/features/teacher/actions";

export const metadata = { title: "Wilayah Mengajar" };

export default async function Page() {
  const { supabase, user } = await requireRole("TEACHER");
  const { data } = await supabase.from("teacher_service_areas").select("*").eq("teacher_id", user.id).order("city");
  return (
    <>
      <PageHeader title="Wilayah Mengajar" description="Kota/kecamatan yang bisa Anda jangkau untuk les tatap muka. Dipakai pada skor lokasi pencocokan." icon={MapPinned} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Wilayah aktif">
          <ul className="divide-y divide-border">
            {!data?.length && <Empty>Belum ada wilayah. Tambahkan minimal satu.</Empty>}
            {(data ?? []).map((a) => (
              <li key={a.id} className="flex items-center gap-3 p-4"><MapPinned className="h-5 w-5 text-primary" />
                <p className="flex-1 font-medium">{a.district ? `${a.district}, ` : ""}{a.city}, {a.province}</p>
                <ActionButton action={deleteServiceArea.bind(null, a.id)} variant="ghost" confirmText="Hapus wilayah ini?"><Trash2 className="h-4 w-4" /></ActionButton></li>
            ))}
          </ul>
        </Panel>
        <Panel title="Tambah wilayah"><div className="p-5">
          <ActionForm action={addServiceArea} submit="Tambah wilayah" resetOnSuccess>
            <Field label="Provinsi"><Input name="province" required /></Field>
            <Grid2><Field label="Kota/Kabupaten"><Input name="city" required /></Field><Field label="Kecamatan (opsional)"><Input name="district" /></Field></Grid2>
          </ActionForm>
        </div></Panel>
      </div>
    </>
  );
}
