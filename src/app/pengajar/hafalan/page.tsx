import { Peran } from "@prisma/client";
import { HafalanManager } from "@/components/pengajar/hafalan-manager";
import { RoleHeader } from "@/components/role-header";
import { requireAuthPage } from "@/lib/auth";
import {
  listLogHafalanBySantri,
  listSantriOptionsByTahunAjaran,
} from "@/lib/services/hafalan";
import { listTahunAjaran } from "@/lib/services/santri";

export default async function PengajarHafalanPage() {
  await requireAuthPage([Peran.PENGAJAR]);

  const tahunAjaranList = await listTahunAjaran();
  const defaultTahunAjaran =
    tahunAjaranList.find((ta) => ta.aktif) ?? tahunAjaranList[0];
  const initialTahunAjaranId = defaultTahunAjaran?.id ?? 0;

  const initialSantriList = initialTahunAjaranId
    ? await listSantriOptionsByTahunAjaran(initialTahunAjaranId)
    : [];
  const initialSelectedSantriId = initialSantriList[0]?.id ?? null;
  const initialRiwayat = initialSelectedSantriId
    ? await listLogHafalanBySantri(initialSelectedSantriId)
    : [];

  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <RoleHeader
        title="Riwayat & Log Hafalan Harian"
        subtitle="Peran: Pengajar"
        peran={Peran.PENGAJAR}
        activeHref="/pengajar/hafalan"
      />
      <HafalanManager
        tahunAjaranList={tahunAjaranList}
        initialTahunAjaranId={initialTahunAjaranId}
        initialSantriList={initialSantriList}
        initialSelectedSantriId={initialSelectedSantriId}
        initialRiwayat={initialRiwayat}
      />
    </main>
  );
}
