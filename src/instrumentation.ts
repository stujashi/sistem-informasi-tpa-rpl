import { PemicuCadangan } from "@prisma/client";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") {
    return;
  }

  const [{ registerDailyBackupScheduler }, { createBackupArchive }] =
    await Promise.all([
      import("@/lib/scheduler"),
      import("@/lib/services/backup"),
    ]);

  registerDailyBackupScheduler(async () => {
    try {
      await createBackupArchive({ pemicu: PemicuCadangan.TERJADWAL });
    } catch (err) {
      console.error("Gagal menjalankan pencadangan terjadwal 23:59 WIB:", err);
    }
  });
}
