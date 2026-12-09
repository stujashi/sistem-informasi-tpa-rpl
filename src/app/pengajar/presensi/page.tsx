import { Peran } from "@prisma/client";
import { PresensiManager } from "@/components/pengajar/presensi-manager";
import { RoleHeader } from "@/components/role-header";
import { requireAuthPage } from "@/lib/auth";
import { getWibDateString } from "@/lib/date";
import { getPresensiKelas } from "@/lib/services/presensi";
import { listTahunAjaran } from "@/lib/services/santri";

export default async function PengajarPresensiPage() {
  await requireAuthPage([Peran.PENGAJAR]);

  const tahunAjaranList = await listTahunAjaran();
  const defaultTahunAjaran =
    tahunAjaranList.find((ta) => ta.aktif) ?? tahunAjaranList[0];
  const initialTahunAjaranId = defaultTahunAjaran?.id ?? 0;
  const todayWib = getWibDateString();

  const initialData = await getPresensiKelas({
    tahunAjaranId: initialTahunAjaranId,
    tanggal: todayWib,
  });

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <RoleHeader
        title="Presensi Pengecualian"
        subtitle="Peran: Pengajar"
        peran={Peran.PENGAJAR}
        activeHref="/pengajar/presensi"
      />
      <PresensiManager
        tahunAjaranList={tahunAjaranList}
        initialData={initialData}
      />
    </main>
  );
}
