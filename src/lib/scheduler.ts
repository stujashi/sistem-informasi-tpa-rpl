import cron, { type ScheduledTask } from "node-cron";
import { WIB_TIMEZONE } from "./date";

const globalForScheduler = globalThis as unknown as {
  backupCronTask?: ScheduledTask;
};

/**
 * Kerangka penjadwal pencadangan harian pukul 23:59 WIB (FR-13, UC-07).
 * Handler pencadangan aktual akan dihubungkan pada tahap implementasi UC-07.
 */
export function registerDailyBackupScheduler(onTrigger: () => Promise<void>) {
  if (globalForScheduler.backupCronTask) {
    return globalForScheduler.backupCronTask;
  }

  globalForScheduler.backupCronTask = cron.schedule(
    "59 23 * * *",
    () => {
      void onTrigger();
    },
    { timezone: WIB_TIMEZONE },
  );

  return globalForScheduler.backupCronTask;
}
