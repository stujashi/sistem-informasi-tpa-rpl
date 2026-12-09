import { Peran } from "@prisma/client";
import { IuranManager } from "@/components/pengurus/iuran-manager";
import { RoleHeader } from "@/components/role-header";
import { requireAuthPage } from "@/lib/auth";
import { getBulanOptions, getSystemNow, getWibMonthString } from "@/lib/date";
import { getRekapIuran } from "@/lib/services/iuran";
import { listTahunAjaran } from "@/lib/services/santri";

export const dynamic = "force-dynamic";

export default async function PengurusIuranPage() {
  await requireAuthPage([Peran.PENGURUS_TPA]);

  const tahunAjaranList = await listTahunAjaran();
  const defaultTahunAjaran =
    tahunAjaranList.find((ta) => ta.aktif) ?? tahunAjaranList[0];
  const initialTahunAjaranId = defaultTahunAjaran?.id ?? 0;

  const now = getSystemNow();
  const currentMonth = getWibMonthString(now);
  const bulanOptions = getBulanOptions(now);

  const initialRekap = await getRekapIuran({
    tahunAjaranId: initialTahunAjaranId,
    bulan: currentMonth,
    statusFilter: "SEMUA",
    now,
  });

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <RoleHeader
        title="Status dan Rekap Iuran Bulanan"
        subtitle="Peran: Pengurus TPA"
        peran={Peran.PENGURUS_TPA}
        activeHref="/pengurus/iuran"
      />
      <IuranManager
        tahunAjaranList={tahunAjaranList}
        bulanOptions={bulanOptions}
        initialRekap={initialRekap}
      />
    </main>
  );
}
