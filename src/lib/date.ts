import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { toZonedTime } from "date-fns-tz";

export const WIB_TIMEZONE = "Asia/Jakarta";

const NAMA_BULAN_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

/**
 * Mengembalikan waktu sistem saat ini.
 * Mendukung variabel lingkungan opsional APP_SYSTEM_DATE (mis. "2026-11-28" atau ISO WIB)
 * khusus untuk pengujian lokal terukur AC-15.1, AC-15.2, dan AC-16.1 tanpa mengubah jam OS.
 */
export function getSystemNow(): Date {
  const override = process.env.APP_SYSTEM_DATE?.trim();
  if (override) {
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(override)
      ? `${override}T10:00:00+07:00`
      : override;
    const parsed = new Date(normalized);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date();
}

/** Mengembalikan objek Date yang dikonversi ke zona waktu WIB (Asia/Jakarta). */
export function getWibDate(date: Date = getSystemNow()): Date {
  return toZonedTime(date, WIB_TIMEZONE);
}

/** Format tanggal WIB: YYYY-MM-DD (dipakai pada Presensi & LogHafalan). */
export function getWibDateString(date: Date = getSystemNow()): string {
  return format(getWibDate(date), "yyyy-MM-dd");
}

/** Format bulan tagihan WIB: YYYY-MM (dipakai pada IuranBulanan). */
export function getWibMonthString(date: Date = getSystemNow()): string {
  return format(getWibDate(date), "yyyy-MM");
}

/** Format label bulan Indonesia dari YYYY-MM, contoh: "2026-11" -> "November 2026". */
export function formatBulanIndonesia(bulan: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(bulan);
  if (!match) return bulan;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const monthName = NAMA_BULAN_ID[monthIdx];
  return monthName ? `${monthName} ${year}` : bulan;
}

/** Format tanggal singkat WIB, contoh: "28 Nov 2026". */
export function formatTanggalSingkatWib(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return format(getWibDate(parsed), "dd MMM yyyy", { locale: idLocale });
}

/** Format waktu lengkap WIB, contoh: "30 Nov 2026, 23:59 WIB". */
export function formatWaktuLengkapWib(date: Date | string): string {
  const parsed = typeof date === "string" ? new Date(date) : date;
  return `${format(getWibDate(parsed), "dd MMM yyyy, HH:mm", { locale: idLocale })} WIB`;
}

/** Format kode arsip WIB, contoh: "BKP-20261130-2359". */
export function formatKodeArsipWib(
  date: Date = new Date(),
  includeSeconds = false,
): string {
  const wib = getWibDate(date);
  return includeSeconds
    ? `BKP-${format(wib, "yyyyMMdd-HHmmss")}`
    : `BKP-${format(wib, "yyyyMMdd-HHmm")}`;
}

/** Daftar pilihan bulan tagihan (YYYY-MM) mencakup tahun berjalan dan periode Tahun Ajaran. */
export function getBulanOptions(
  referenceDate: Date = getSystemNow(),
): { value: string; label: string }[] {
  const currentYear = getWibDate(referenceDate).getFullYear();
  const years = [currentYear - 1, currentYear, currentYear + 1];
  const options: { value: string; label: string }[] = [];

  for (const year of years) {
    for (let m = 1; m <= 12; m++) {
      const value = `${year}-${String(m).padStart(2, "0")}`;
      options.push({
        value,
        label: formatBulanIndonesia(value),
      });
    }
  }

  return options;
}

/**
 * Mengecek apakah tanggal berada pada rentang pengingat jatuh tempo iuran:
 * tanggal 25 hingga hari terakhir bulan berjalan (FR-15, UC-08).
 */
export function isDalamRentangJatuhTempo(date: Date = getSystemNow()): boolean {
  const wib = getWibDate(date);
  return wib.getDate() >= 25;
}
