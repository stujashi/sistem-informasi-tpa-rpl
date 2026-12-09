import { Peran } from "@prisma/client";
import { PencadanganManager } from "@/components/pengurus/pencadangan-manager";
import { RoleHeader } from "@/components/role-header";
import { requireAuthPage } from "@/lib/auth";
import { listBackupArchives } from "@/lib/services/backup";

export default async function PengurusPencadanganPage() {
  await requireAuthPage([Peran.PENGURUS_TPA]);

  const initialArchives = await listBackupArchives();

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <RoleHeader
        title="Pencadangan (Backup) Data TPA"
        subtitle="Peran: Pengurus TPA"
        peran={Peran.PENGURUS_TPA}
        activeHref="/pengurus/pencadangan"
      />
      <PencadanganManager initialArchives={initialArchives} />
    </main>
  );
}
