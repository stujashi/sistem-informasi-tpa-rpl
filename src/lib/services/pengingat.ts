import { StatusIuran } from "@prisma/client";
import {
  formatBulanIndonesia,
  getSystemNow,
  getWibDate,
  getWibMonthString,
  isDalamRentangJatuhTempo,
} from "@/lib/date";

export interface PengingatOrangTuaResult {
  aktif: boolean;
  bulanBerjalan: string;
  bulanLabel: string;
  tanggalWib: number;
  pesan: string | null;
}

export interface PengingatPengurusResult {
  aktif: boolean;
  bulanBerjalan: string;
  bulanLabel: string;
  totalBelumLunas: number;
  pesan: string | null;
}

/**
 * Mengevaluasi kondisi pengingat jatuh tempo iuran pada Dasbor Orang Tua (UC-08, FR-15, FR-16).
 * Aktif hanya selama tanggal kalender WIB berada pada rentang 25–akhir bulan berjalan
 * dan status iuran bulan berjalan bernilai BELUM_LUNAS.
 */
export function evaluasiPengingatOrangTua(params: {
  statusIuranBulanIni: StatusIuran;
  now?: Date;
}): PengingatOrangTuaResult {
  const now = params.now ?? getSystemNow();
  const wib = getWibDate(now);
  const bulanBerjalan = getWibMonthString(now);
  const bulanLabel = formatBulanIndonesia(bulanBerjalan);
  const dalamRentang = isDalamRentangJatuhTempo(now);

  // FR-15 & FR-16: aktif hanya jika tanggal 25–akhir bulan dan status BELUM_LUNAS
  const aktif =
    dalamRentang && params.statusIuranBulanIni === StatusIuran.BELUM_LUNAS;

  return {
    aktif,
    bulanBerjalan,
    bulanLabel,
    tanggalWib: wib.getDate(),
    pesan: aktif
      ? `Iuran bulan ${bulanLabel} berstatus Belum Lunas (batas pengecekan tanggal 28). Harap segera melakukan pembayaran ke pengurus TPA.`
      : null,
  };
}

/**
 * Mengevaluasi kondisi peringatan jatuh tempo akhir bulan pada halaman Iuran Pengurus TPA (UC-08, FR-15, FR-16).
 * Aktif selama tanggal kalender WIB berada pada rentang 25–akhir bulan berjalan,
 * bulan yang sedang dilihat adalah bulan berjalan, dan masih ada santri berstatus BELUM_LUNAS.
 */
export function evaluasiPengingatPengurus(params: {
  bulanDilihat: string;
  totalBelumLunas: number;
  now?: Date;
}): PengingatPengurusResult {
  const now = params.now ?? getSystemNow();
  const bulanBerjalan = getWibMonthString(now);
  const bulanLabel = formatBulanIndonesia(bulanBerjalan);
  const dalamRentang = isDalamRentangJatuhTempo(now);

  const aktif =
    dalamRentang &&
    params.bulanDilihat === bulanBerjalan &&
    params.totalBelumLunas > 0;

  return {
    aktif,
    bulanBerjalan,
    bulanLabel,
    totalBelumLunas: params.totalBelumLunas,
    pesan: aktif
      ? `Pemeriksaan rutin akhir bulan (tanggal 28). Terdapat ${params.totalBelumLunas} santri dengan status Belum Lunas pada ${bulanLabel}.`
      : null,
  };
}
