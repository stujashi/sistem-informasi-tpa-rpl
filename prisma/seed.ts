import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import {
  Peran,
  PemicuCadangan,
  PrismaClient,
  StatusCadangan,
  StatusHafalan,
  StatusIuran,
  StatusPresensi,
} from "@prisma/client";

const prisma = new PrismaClient();

async function upsertSantri(data: {
  namaLengkap: string;
  asal: string;
  alamat: string;
  alasanMasuk: string;
  nomorWaOrangTua: string;
  tahunAjaranId: number;
  orangTuaId: number;
}) {
  const existing = await prisma.santri.findFirst({
    where: {
      namaLengkap: data.namaLengkap,
      tahunAjaranId: data.tahunAjaranId,
    },
  });

  if (existing) {
    return prisma.santri.update({
      where: { id: existing.id },
      data,
    });
  }

  return prisma.santri.create({ data });
}

async function ensureLogHafalan(data: {
  santriId: number;
  tanggal: string;
  surahJilid: string;
  ayatHalaman: string;
  status: StatusHafalan;
  createdAt: Date;
}) {
  const existing = await prisma.logHafalan.findFirst({
    where: {
      santriId: data.santriId,
      tanggal: data.tanggal,
      surahJilid: data.surahJilid,
      ayatHalaman: data.ayatHalaman,
    },
  });

  if (!existing) {
    await prisma.logHafalan.create({ data });
  }
}

async function main() {
  console.log("Memulai pengisian data contoh (seed) Sistem Informasi TPA...");

  // 1. Akun Pengguna (AC-01.1, AC-01.2, AC-03.1, AC-12.1)
  const hashPengurus = await bcrypt.hash("pengurus123", 10);
  const hashPengajar = await bcrypt.hash("pengajar123", 10);
  const hashOrangTua = await bcrypt.hash("123456", 10);

  await prisma.pengguna.upsert({
    where: { identifier: "pengurus01" },
    update: {},
    create: {
      identifier: "pengurus01",
      kataSandiHash: hashPengurus,
      peran: Peran.PENGURUS_TPA,
      persetujuanDataDisetujui: true,
    },
  });

  await prisma.pengguna.upsert({
    where: { identifier: "pengajar01" },
    update: {},
    create: {
      identifier: "pengajar01",
      kataSandiHash: hashPengajar,
      peran: Peran.PENGAJAR,
      persetujuanDataDisetujui: true,
    },
  });

  // Orang Tua Ahmad Fauzan — sudah menyetujui consent (AC-01.2, AC-12.1)
  const ortuAhmad = await prisma.pengguna.upsert({
    where: { identifier: "081234567890" },
    update: {},
    create: {
      identifier: "081234567890",
      kataSandiHash: hashOrangTua,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: new Date("2026-11-01T08:00:00+07:00"),
    },
  });

  // Orang Tua Siti Aisyah — belum menyetujui consent (AC-03.1, AC-03.2, AC-N02.1)
  const ortuSiti = await prisma.pengguna.upsert({
    where: { identifier: "081398765432" },
    update: {},
    create: {
      identifier: "081398765432",
      kataSandiHash: hashOrangTua,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: false,
      tanggalPersetujuan: null,
    },
  });

  // Orang Tua Muhammad Rizky — sudah menyetujui consent (Wireframe 2 & 3, AC-07.1, AC-15.1)
  const ortuRizky = await prisma.pengguna.upsert({
    where: { identifier: "085211223344" },
    update: {},
    create: {
      identifier: "085211223344",
      kataSandiHash: hashOrangTua,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: new Date("2026-11-02T09:00:00+07:00"),
    },
  });

  // Orang Tua Zaid — santri baru tanpa riwayat presensi & hafalan (AC-10.2, UC-06 TN-1)
  const ortuZaid = await prisma.pengguna.upsert({
    where: { identifier: "081900000001" },
    update: {},
    create: {
      identifier: "081900000001",
      kataSandiHash: hashOrangTua,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: new Date("2026-11-03T09:00:00+07:00"),
    },
  });

  // Orang Tua santri Tahun Ajaran 2025/2026 (AC-05.1)
  const ortuBudi = await prisma.pengguna.upsert({
    where: { identifier: "081900000002" },
    update: {},
    create: {
      identifier: "081900000002",
      kataSandiHash: hashOrangTua,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: new Date("2025-07-15T09:00:00+07:00"),
    },
  });

  const ortuAina = await prisma.pengguna.upsert({
    where: { identifier: "081900000003" },
    update: {},
    create: {
      identifier: "081900000003",
      kataSandiHash: hashOrangTua,
      peran: Peran.ORANG_TUA,
      persetujuanDataDisetujui: true,
      tanggalPersetujuan: new Date("2025-07-16T09:00:00+07:00"),
    },
  });

  // 2. Tahun Ajaran (AC-04.1, AC-05.1, AC-07.1, AC-08.1)
  const ta2025 = await prisma.tahunAjaran.upsert({
    where: { nama: "2025/2026" },
    update: { aktif: false },
    create: { nama: "2025/2026", aktif: false },
  });

  const ta2026 = await prisma.tahunAjaran.upsert({
    where: { nama: "2026/2027" },
    update: { aktif: true },
    create: { nama: "2026/2027", aktif: true },
  });

  // 3. Data Santri
  // 2 santri pada Tahun Ajaran 2025/2026 (AC-05.1 & AC-07.2)
  const budi = await upsertSantri({
    namaLengkap: "Budi Santoso",
    asal: "SDN 02",
    alamat: "Jl. Melati No. 8",
    alasanMasuk: "Belajar membaca Iqra dan hafalan surat pendek",
    nomorWaOrangTua: "081900000002",
    tahunAjaranId: ta2025.id,
    orangTuaId: ortuBudi.id,
  });

  const aina = await upsertSantri({
    namaLengkap: "Aina Zahra",
    asal: "SDN 05",
    alamat: "Jl. Anggrek No. 3",
    alasanMasuk: "Memperbaiki tajwid bacaan Al-Qur'an",
    nomorWaOrangTua: "081900000003",
    tahunAjaranId: ta2025.id,
    orangTuaId: ortuAina.id,
  });

  // 4 santri pada Tahun Ajaran 2026/2027 (Wireframe 2, AC-06, AC-07, AC-10.1, AC-10.2, AC-12.1)
  const ahmad = await upsertSantri({
    namaLengkap: "Ahmad Fauzan",
    asal: "SDN 01",
    alamat: "Jl. Merpati No. 4",
    alasanMasuk: "Ingin lancar membaca Al-Qur'an",
    nomorWaOrangTua: "081234567890",
    tahunAjaranId: ta2026.id,
    orangTuaId: ortuAhmad.id,
  });

  const siti = await upsertSantri({
    namaLengkap: "Siti Aisyah",
    asal: "SDN 03",
    alamat: "Jl. Kenanga No. 12",
    alasanMasuk: "Ingin belajar mengaji dan menghafal Juz 30",
    nomorWaOrangTua: "081398765432",
    tahunAjaranId: ta2026.id,
    orangTuaId: ortuSiti.id,
  });

  const rizky = await upsertSantri({
    namaLengkap: "Muhammad Rizky",
    asal: "MI Al-Huda",
    alamat: "Jl. Dahlia No. 7",
    alasanMasuk: "Memperdalam bacaan Al-Qur'an di sore hari",
    nomorWaOrangTua: "085211223344",
    tahunAjaranId: ta2026.id,
    orangTuaId: ortuRizky.id,
  });

  const zaid = await upsertSantri({
    namaLengkap: "Zaid",
    asal: "SDN 04",
    alamat: "Jl. Mawar No. 10",
    alasanMasuk: "Mulai belajar Iqra dari dasar",
    nomorWaOrangTua: "081900000001",
    tahunAjaranId: ta2026.id,
    orangTuaId: ortuZaid.id,
  });

  // 4. Iuran Bulanan (AC-06.1, AC-06.2, AC-07.1, AC-07.2, AC-15.1, AC-16.1)
  const iuranRecords = [
    // Tahun Ajaran 2026/2027 — November 2026 (tepat 2 Belum Lunas: Siti Aisyah & Muhammad Rizky)
    {
      santriId: ahmad.id,
      bulan: "2026-11",
      status: StatusIuran.LUNAS,
      tanggalPembaruan: new Date("2026-11-28T16:00:00+07:00"),
    },
    {
      santriId: siti.id,
      bulan: "2026-11",
      status: StatusIuran.BELUM_LUNAS,
      tanggalPembaruan: null,
    },
    {
      santriId: rizky.id,
      bulan: "2026-11",
      status: StatusIuran.BELUM_LUNAS,
      tanggalPembaruan: null,
    },
    {
      santriId: zaid.id,
      bulan: "2026-11",
      status: StatusIuran.LUNAS,
      tanggalPembaruan: new Date("2026-11-25T16:00:00+07:00"),
    },
    // Tahun Ajaran 2026/2027 — Desember 2026 (bulan berjalan)
    {
      santriId: ahmad.id,
      bulan: "2026-12",
      status: StatusIuran.LUNAS,
      tanggalPembaruan: new Date("2026-12-05T16:00:00+07:00"),
    },
    {
      santriId: siti.id,
      bulan: "2026-12",
      status: StatusIuran.BELUM_LUNAS,
      tanggalPembaruan: null,
    },
    {
      santriId: rizky.id,
      bulan: "2026-12",
      status: StatusIuran.BELUM_LUNAS,
      tanggalPembaruan: null,
    },
    {
      santriId: zaid.id,
      bulan: "2026-12",
      status: StatusIuran.LUNAS,
      tanggalPembaruan: new Date("2026-12-05T16:00:00+07:00"),
    },
    // Tahun Ajaran 2025/2026 — November 2026 (semua Lunas untuk menguji AC-07.2)
    {
      santriId: budi.id,
      bulan: "2026-11",
      status: StatusIuran.LUNAS,
      tanggalPembaruan: new Date("2026-11-20T16:00:00+07:00"),
    },
    {
      santriId: aina.id,
      bulan: "2026-11",
      status: StatusIuran.LUNAS,
      tanggalPembaruan: new Date("2026-11-21T16:00:00+07:00"),
    },
  ];

  for (const item of iuranRecords) {
    await prisma.iuranBulanan.upsert({
      where: {
        santriId_bulan: { santriId: item.santriId, bulan: item.bulan },
      },
      update: {
        status: item.status,
        tanggalPembaruan: item.tanggalPembaruan,
      },
      create: item,
    });
  }

  // 5. Presensi Harian (tanggal 2026-12-01 sengaja dibiarkan kosong untuk uji AC-08.1 & AC-09.1)
  const presensiRecords = [
    { santriId: ahmad.id, tanggal: "2026-11-30", status: StatusPresensi.HADIR },
    { santriId: siti.id, tanggal: "2026-11-30", status: StatusPresensi.HADIR },
    { santriId: rizky.id, tanggal: "2026-11-30", status: StatusPresensi.HADIR },
    { santriId: ahmad.id, tanggal: "2026-11-29", status: StatusPresensi.HADIR },
    { santriId: siti.id, tanggal: "2026-11-29", status: StatusPresensi.HADIR },
    { santriId: rizky.id, tanggal: "2026-11-29", status: StatusPresensi.IZIN },
  ];

  for (const item of presensiRecords) {
    await prisma.presensi.upsert({
      where: {
        santriId_tanggal: { santriId: item.santriId, tanggal: item.tanggal },
      },
      update: { status: item.status },
      create: item,
    });
  }

  // 6. Log Hafalan Harian (AC-10.1, AC-10.2, Wireframe 5 & 6 — Zaid sengaja tanpa log hafalan)
  await ensureLogHafalan({
    santriId: ahmad.id,
    tanggal: "2026-11-28",
    surahJilid: "An-Nazi'at",
    ayatHalaman: "Ayat 1-46",
    status: StatusHafalan.LANCAR,
    createdAt: new Date("2026-11-28T16:30:00+07:00"),
  });

  await ensureLogHafalan({
    santriId: ahmad.id,
    tanggal: "2026-11-30",
    surahJilid: "An-Naba",
    ayatHalaman: "Ayat 1-15",
    status: StatusHafalan.MENGULANG,
    createdAt: new Date("2026-11-30T16:30:00+07:00"),
  });

  await ensureLogHafalan({
    santriId: siti.id,
    tanggal: "2026-11-29",
    surahJilid: "Iqra Jilid 3",
    ayatHalaman: "Halaman 12-14",
    status: StatusHafalan.MENGULANG,
    createdAt: new Date("2026-11-29T16:30:00+07:00"),
  });

  await ensureLogHafalan({
    santriId: siti.id,
    tanggal: "2026-11-30",
    surahJilid: "Iqra Jilid 3",
    ayatHalaman: "Halaman 14-16",
    status: StatusHafalan.LANCAR,
    createdAt: new Date("2026-11-30T16:30:00+07:00"),
  });

  await ensureLogHafalan({
    santriId: rizky.id,
    tanggal: "2026-11-30",
    surahJilid: "Iqra Jilid 4",
    ayatHalaman: "Halaman 5-7",
    status: StatusHafalan.LANCAR,
    createdAt: new Date("2026-11-30T16:40:00+07:00"),
  });

  // 7. Arsip Cadangan Contoh (AC-13.1, AC-N04.1, Wireframe 7)
  const backupDir = path.resolve(process.cwd(), process.env.BACKUP_DIR || "./backups");
  fs.mkdirSync(backupDir, { recursive: true });

  const kodeArsip = "BKP-20261130-2359";
  const namaBerkas = `${kodeArsip}.json`;
  const [allSantri, allIuran, allPresensi, allHafalan] = await Promise.all([
    prisma.santri.findMany({ orderBy: { id: "asc" } }),
    prisma.iuranBulanan.findMany({ orderBy: { id: "asc" } }),
    prisma.presensi.findMany({ orderBy: { id: "asc" } }),
    prisma.logHafalan.findMany({ orderBy: { id: "asc" } }),
  ]);

  const snapshot = {
    kodeArsip,
    waktuPencadangan: "2026-11-30T23:59:00+07:00",
    pemicu: PemicuCadangan.TERJADWAL,
    data: {
      santri: allSantri,
      iuranBulanan: allIuran,
      presensi: allPresensi,
      logHafalan: allHafalan,
    },
  };

  fs.writeFileSync(
    path.join(backupDir, namaBerkas),
    JSON.stringify(snapshot, null, 2),
    "utf-8",
  );

  await prisma.arsipCadangan.upsert({
    where: { kodeArsip },
    update: {
      status: StatusCadangan.TERSIMPAN,
      namaBerkas,
    },
    create: {
      kodeArsip,
      waktuPencadangan: new Date("2026-11-30T23:59:00+07:00"),
      pemicu: PemicuCadangan.TERJADWAL,
      cakupanData: "Santri, Iuran, Presensi, Hafalan",
      status: StatusCadangan.TERSIMPAN,
      namaBerkas,
      keteranganGagal: null,
    },
  });

  console.log("Seed selesai: 8 pengguna, 2 tahun ajaran, 6 santri, iuran, presensi, log hafalan, dan 1 arsip cadangan contoh.");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
