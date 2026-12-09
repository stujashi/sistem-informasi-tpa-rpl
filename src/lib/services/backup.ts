import fs from "node:fs";
import path from "node:path";
import {
  PemicuCadangan,
  StatusCadangan,
  type StatusHafalan,
  type StatusIuran,
  type StatusPresensi,
} from "@prisma/client";
import { formatKodeArsipWib, getWibDateString } from "@/lib/date";
import { prisma } from "@/lib/prisma";

export const CAKUPAN_DATA_DEFAULT = "Santri, Iuran, Presensi, Hafalan";

export interface ArsipCadanganItem {
  id: number;
  kodeArsip: string;
  waktuPencadangan: string;
  pemicu: PemicuCadangan;
  cakupanData: string;
  status: StatusCadangan;
  namaBerkas: string | null;
  keteranganGagal: string | null;
}

export function resolveBackupDir(overrideDir?: string): string {
  return path.resolve(
    process.cwd(),
    overrideDir ?? process.env.BACKUP_DIR ?? "./backups",
  );
}

export async function collectOperationalSnapshot() {
  const [tahunAjaran, santri, iuranBulanan, presensi, logHafalan] =
    await Promise.all([
      prisma.tahunAjaran.findMany({ orderBy: { id: "asc" } }),
      prisma.santri.findMany({ orderBy: { id: "asc" } }),
      prisma.iuranBulanan.findMany({ orderBy: { id: "asc" } }),
      prisma.presensi.findMany({ orderBy: { id: "asc" } }),
      prisma.logHafalan.findMany({ orderBy: { id: "asc" } }),
    ]);

  return {
    tahunAjaran,
    santri,
    iuranBulanan,
    presensi,
    logHafalan,
  };
}

async function generateUniqueKodeArsip(now: Date): Promise<string> {
  const baseCode = formatKodeArsipWib(now, false);
  const existingBase = await prisma.arsipCadangan.findUnique({
    where: { kodeArsip: baseCode },
    select: { id: true },
  });
  if (!existingBase) {
    return baseCode;
  }

  const secCode = formatKodeArsipWib(now, true);
  const existingSec = await prisma.arsipCadangan.findUnique({
    where: { kodeArsip: secCode },
    select: { id: true },
  });
  if (!existingSec) {
    return secCode;
  }

  let suffix = 1;
  while (true) {
    const candidate = `${secCode}-${suffix}`;
    const exists = await prisma.arsipCadangan.findUnique({
      where: { kodeArsip: candidate },
      select: { id: true },
    });
    if (!exists) return candidate;
    suffix += 1;
  }
}

function serializeArchive(row: {
  id: number;
  kodeArsip: string;
  waktuPencadangan: Date;
  pemicu: PemicuCadangan;
  cakupanData: string;
  status: StatusCadangan;
  namaBerkas: string | null;
  keteranganGagal: string | null;
}): ArsipCadanganItem {
  return {
    id: row.id,
    kodeArsip: row.kodeArsip,
    waktuPencadangan: row.waktuPencadangan.toISOString(),
    pemicu: row.pemicu,
    cakupanData: row.cakupanData,
    status: row.status,
    namaBerkas: row.namaBerkas,
    keteranganGagal: row.keteranganGagal,
  };
}

export async function listBackupArchives(): Promise<ArsipCadanganItem[]> {
  const rows = await prisma.arsipCadangan.findMany({
    orderBy: [{ waktuPencadangan: "desc" }, { id: "desc" }],
  });
  return rows.map(serializeArchive);
}

/**
 * Membuat arsip cadangan penuh (Santri, Iuran, Presensi, Hafalan) — FR-13, NFR-04, UC-07.
 * Jika penulisan berkas gagal (Skenario Tidak Normal 1), status GAGAL dan penyebab dicatat
 * tanpa mengubah data operasional utama.
 */
export async function createBackupArchive(options?: {
  pemicu?: PemicuCadangan;
  now?: Date;
  backupDir?: string;
}): Promise<ArsipCadanganItem> {
  const pemicu = options?.pemicu ?? PemicuCadangan.MANUAL;
  const now = options?.now ?? new Date();
  const kodeArsip = await generateUniqueKodeArsip(now);
  const namaBerkas = `${kodeArsip}.json`;
  const targetDir = resolveBackupDir(options?.backupDir);

  const data = await collectOperationalSnapshot();
  const payload = {
    kodeArsip,
    waktuPencadangan: now.toISOString(),
    pemicu,
    cakupanData: CAKUPAN_DATA_DEFAULT,
    data,
  };

  try {
    fs.mkdirSync(targetDir, { recursive: true });
    const fullPath = path.join(targetDir, namaBerkas);
    fs.writeFileSync(fullPath, JSON.stringify(payload, null, 2), "utf-8");

    const saved = await prisma.arsipCadangan.create({
      data: {
        kodeArsip,
        waktuPencadangan: now,
        pemicu,
        cakupanData: CAKUPAN_DATA_DEFAULT,
        status: StatusCadangan.TERSIMPAN,
        namaBerkas,
        keteranganGagal: null,
      },
    });
    return serializeArchive(saved);
  } catch (err) {
    const reason =
      err instanceof Error ? err.message : "Kesalahan penulisan berkas cadangan.";
    const failed = await prisma.arsipCadangan.create({
      data: {
        kodeArsip,
        waktuPencadangan: now,
        pemicu,
        cakupanData: CAKUPAN_DATA_DEFAULT,
        status: StatusCadangan.GAGAL,
        namaBerkas: null,
        keteranganGagal: reason,
      },
    });
    return serializeArchive(failed);
  }
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Menghasilkan berkas CSV gabungan data Iuran Bulanan dan Presensi (FR-14, AC-14.1, Asumsi A-13).
 */
export async function buildIuranPresensiCsv(now: Date = new Date()): Promise<{
  filename: string;
  content: string;
}> {
  const [iuranList, presensiList] = await Promise.all([
    prisma.iuranBulanan.findMany({
      include: { santri: { include: { tahunAjaran: true } } },
      orderBy: [{ bulan: "desc" }, { santriId: "asc" }],
    }),
    prisma.presensi.findMany({
      include: { santri: { include: { tahunAjaran: true } } },
      orderBy: [{ tanggal: "desc" }, { santriId: "asc" }],
    }),
  ]);

  const header = [
    "jenis_data",
    "id_catatan",
    "id_santri",
    "nama_santri",
    "tahun_ajaran",
    "nomor_wa_orang_tua",
    "periode_atau_tanggal",
    "status",
    "waktu_pembaruan",
  ];

  const lines: string[] = [header.join(",")];

  for (const row of iuranList) {
    lines.push(
      [
        "IURAN",
        row.id,
        row.santriId,
        row.santri.namaLengkap,
        row.santri.tahunAjaran.nama,
        row.santri.nomorWaOrangTua,
        row.bulan,
        row.status,
        row.tanggalPembaruan ? row.tanggalPembaruan.toISOString() : "",
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }

  for (const row of presensiList) {
    lines.push(
      [
        "PRESENSI",
        row.id,
        row.santriId,
        row.santri.namaLengkap,
        row.santri.tahunAjaran.nama,
        row.santri.nomorWaOrangTua,
        row.tanggal,
        row.status,
        row.updatedAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }

  const dateTag = getWibDateString(now).replace(/-/g, "");
  return {
    filename: `iuran-presensi-${dateTag}.csv`,
    content: lines.join("\r\n") + "\r\n",
  };
}

/**
 * Menghasilkan berkas JSON arsip lengkap 4 entitas (FR-14, AC-14.1, NFR-04).
 */
export async function buildFullJsonExport(now: Date = new Date()): Promise<{
  filename: string;
  content: string;
}> {
  const data = await collectOperationalSnapshot();
  const payload = {
    waktuEkspor: now.toISOString(),
    cakupanData: CAKUPAN_DATA_DEFAULT,
    data,
  };
  const dateTag = getWibDateString(now).replace(/-/g, "");
  return {
    filename: `arsip-lengkap-${dateTag}.json`,
    content: JSON.stringify(payload, null, 2),
  };
}

/**
 * Membaca berkas arsip JSON historis berdasarkan kodeArsip untuk tombol Unduh per baris.
 */
export async function readBackupArchiveFile(
  kodeArsip: string,
  backupDir?: string,
): Promise<{ filename: string; content: string } | null> {
  const record = await prisma.arsipCadangan.findUnique({
    where: { kodeArsip },
  });

  if (!record || record.status !== StatusCadangan.TERSIMPAN || !record.namaBerkas) {
    return null;
  }

  // Pastikan namaBerkas aman (hanya basename, cegah path traversal)
  const safeName = path.basename(record.namaBerkas);
  const fullPath = path.join(resolveBackupDir(backupDir), safeName);
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const content = fs.readFileSync(fullPath, "utf-8");
  return {
    filename: safeName,
    content,
  };
}

export interface BackupSnapshotPayload {
  data: {
    tahunAjaran?: { id: number; nama: string; aktif: boolean }[];
    santri: {
      id: number;
      namaLengkap: string;
      asal: string;
      alamat: string;
      alasanMasuk: string;
      nomorWaOrangTua: string;
      tahunAjaranId: number;
      orangTuaId: number;
      createdAt: string;
    }[];
    iuranBulanan: {
      id: number;
      santriId: number;
      bulan: string;
      status: StatusIuran;
      tanggalPembaruan: string | null;
    }[];
    presensi: {
      id: number;
      santriId: number;
      tanggal: string;
      status: StatusPresensi;
      updatedAt: string;
    }[];
    logHafalan: {
      id: number;
      santriId: number;
      tanggal: string;
      surahJilid: string;
      ayatHalaman: string;
      status: StatusHafalan;
      createdAt: string;
    }[];
  };
}

/**
 * Utilitas pemulihan transaksional 100% data operasional dari berkas arsip JSON (NFR-04).
 * Disediakan sebagai utilitas internal/CLI (tanpa menambah UI baru di luar SRS sesuai A-13).
 */
export async function restoreOperationalSnapshot(
  payload: BackupSnapshotPayload,
): Promise<{
  santri: number;
  iuranBulanan: number;
  presensi: number;
  logHafalan: number;
}> {
  const { tahunAjaran = [], santri, iuranBulanan, presensi, logHafalan } =
    payload.data;

  await prisma.$transaction(async (tx) => {
    await tx.logHafalan.deleteMany();
    await tx.presensi.deleteMany();
    await tx.iuranBulanan.deleteMany();
    await tx.santri.deleteMany();

    for (const ta of tahunAjaran) {
      await tx.tahunAjaran.upsert({
        where: { id: ta.id },
        update: { nama: ta.nama, aktif: ta.aktif },
        create: { id: ta.id, nama: ta.nama, aktif: ta.aktif },
      });
    }

    for (const s of santri) {
      await tx.santri.create({
        data: {
          id: s.id,
          namaLengkap: s.namaLengkap,
          asal: s.asal,
          alamat: s.alamat,
          alasanMasuk: s.alasanMasuk,
          nomorWaOrangTua: s.nomorWaOrangTua,
          tahunAjaranId: s.tahunAjaranId,
          orangTuaId: s.orangTuaId,
          createdAt: new Date(s.createdAt),
        },
      });
    }

    for (const i of iuranBulanan) {
      await tx.iuranBulanan.create({
        data: {
          id: i.id,
          santriId: i.santriId,
          bulan: i.bulan,
          status: i.status,
          tanggalPembaruan: i.tanggalPembaruan
            ? new Date(i.tanggalPembaruan)
            : null,
        },
      });
    }

    for (const p of presensi) {
      await tx.presensi.create({
        data: {
          id: p.id,
          santriId: p.santriId,
          tanggal: p.tanggal,
          status: p.status,
          updatedAt: new Date(p.updatedAt),
        },
      });
    }

    for (const h of logHafalan) {
      await tx.logHafalan.create({
        data: {
          id: h.id,
          santriId: h.santriId,
          tanggal: h.tanggal,
          surahJilid: h.surahJilid,
          ayatHalaman: h.ayatHalaman,
          status: h.status,
          createdAt: new Date(h.createdAt),
        },
      });
    }
  });

  return {
    santri: santri.length,
    iuranBulanan: iuranBulanan.length,
    presensi: presensi.length,
    logHafalan: logHafalan.length,
  };
}
