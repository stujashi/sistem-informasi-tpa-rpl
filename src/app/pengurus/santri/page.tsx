import { Peran } from "@prisma/client";
import { SantriManager } from "@/components/pengurus/santri-manager";
import { RoleHeader } from "@/components/role-header";
import { requireAuthPage } from "@/lib/auth";
import {
  listSantriByTahunAjaran,
  listTahunAjaran,
} from "@/lib/services/santri";

export default async function PengurusSantriPage() {
  await requireAuthPage([Peran.PENGURUS_TPA]);

  const tahunAjaranList = await listTahunAjaran();
  const defaultTahunAjaran =
    tahunAjaranList.find((ta) => ta.aktif) ?? tahunAjaranList[0];
  const initialTahunAjaranId = defaultTahunAjaran?.id ?? 0;

  const initialSantriList = initialTahunAjaranId
    ? await listSantriByTahunAjaran(initialTahunAjaranId)
    : [];

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <RoleHeader
        title="Manajemen Data Santri & Tahun Ajaran"
        subtitle="Peran: Pengurus TPA"
        peran={Peran.PENGURUS_TPA}
        activeHref="/pengurus/santri"
      />
      <SantriManager
        tahunAjaranList={tahunAjaranList}
        initialTahunAjaranId={initialTahunAjaranId}
        initialSantriList={initialSantriList}
      />
    </main>
  );
}
