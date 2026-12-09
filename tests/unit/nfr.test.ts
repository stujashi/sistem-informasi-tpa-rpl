import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import {
  PemicuCadangan,
  Peran,
  StatusHafalan,
  StatusPresensi,
} from "@prisma/client";
import { getHomePathByRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  type BackupSnapshotPayload,
  createBackupArchive,
  readBackupArchiveFile,
  restoreOperationalSnapshot,
} from "@/lib/services/backup";
import { createLogHafalan } from "@/lib/services/hafalan";
import { getOrangTuaDashboard } from "@/lib/services/orangtua";
import { savePresensiKelas } from "@/lib/services/presensi";

const tempDirs: string[] = [];
const createdArchiveCodes: string[] = [];
const createdSantriIds: number[] = [];
const createdHafalanIds: number[] = [];
const NFR01_DATE = "2026-12-03";

function collectSourceFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

afterAll(async () => {
  if (createdHafalanIds.length > 0) {
    await prisma.logHafalan.deleteMany({
      where: { id: { in: createdHafalanIds } },
    });
  }
  await prisma.presensi.deleteMany({
    where: { tanggal: NFR01_DATE },
  });
  if (createdSantriIds.length > 0) {
    await prisma.santri.deleteMany({
      where: { id: { in: createdSantriIds } },
    });
  }
  if (createdArchiveCodes.length > 0) {
    await prisma.arsipCadangan.deleteMany({
      where: { kodeArsip: { in: createdArchiveCodes } },
    });
  }
  for (const dir of tempDirs) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  await prisma.$disconnect();
});

describe("Verifikasi Kebutuhan Non-Fungsional (NFR-01 s.d. NFR-05)", () => {
  it("NFR-01 (AC-N01.1 — sisi sistem): penyimpanan presensi pengecualian & 15 log hafalan kelas selesai jauh di bawah 180 detik", async () => {
    const ta2026 = await prisma.tahunAjaran.findUnique({
      where: { nama: "2026/2027" },
    });
    const ortu = await prisma.pengguna.findUnique({
      where: { identifier: "081234567890" },
    });
    expect(ta2026).not.toBeNull();
    expect(ortu).not.toBeNull();
    if (!ta2026 || !ortu) return;

    // Tambahkan santri sementara hingga genap 15 santri pada 2026/2027
    const existing = await prisma.santri.findMany({
      where: { tahunAjaranId: ta2026.id },
      orderBy: { id: "asc" },
    });
    const needed = Math.max(0, 15 - existing.length);
    for (let i = 1; i <= needed; i++) {
      const s = await prisma.santri.create({
        data: {
          namaLengkap: `Santri Uji NFR01 #${i}`,
          asal: "SDN Uji",
          alamat: "Jl. Uji NFR",
          alasanMasuk: "Uji performa 15 santri",
          nomorWaOrangTua: ortu.identifier,
          tahunAjaranId: ta2026.id,
          orangTuaId: ortu.id,
        },
      });
      createdSantriIds.push(s.id);
    }

    const all15 = await prisma.santri.findMany({
      where: { tahunAjaranId: ta2026.id },
      orderBy: { id: "asc" },
      take: 15,
    });
    expect(all15).toHaveLength(15);

    const startMs = Date.now();

    // 1. Catat presensi pengecualian (2 santri izin/sakit)
    await savePresensiKelas({
      tahunAjaranId: ta2026.id,
      tanggal: NFR01_DATE,
      entries: [
        { santriId: all15[0].id, status: StatusPresensi.SAKIT },
        { santriId: all15[1].id, status: StatusPresensi.IZIN },
      ],
    });

    // 2. Catat 15 log hafalan harian berurutan
    for (let i = 0; i < all15.length; i++) {
      const entry = await createLogHafalan(
        {
          santriId: all15[i].id,
          surahJilid: "An-Naba",
          ayatHalaman: `Ayat 1-${i + 5}`,
          status: i % 2 === 0 ? StatusHafalan.LANCAR : StatusHafalan.MENGULANG,
        },
        new Date("2026-12-03T16:00:00+07:00"),
      );
      createdHafalanIds.push(entry.id);
    }

    const elapsedSeconds = (Date.now() - startMs) / 1000;
    expect(elapsedSeconds).toBeLessThan(180);
  });

  it("NFR-02 (AC-N02.1 & AC-N02.2): pembatasan peran dan gerbang persetujuan data UU PDP ditegakkan", async () => {
    expect(getHomePathByRole(Peran.ORANG_TUA, false)).toBe("/persetujuan");
    expect(getHomePathByRole(Peran.ORANG_TUA, true)).toBe("/orangtua");
    expect(getHomePathByRole(Peran.PENGAJAR, true)).toBe("/pengajar/presensi");
    expect(getHomePathByRole(Peran.PENGURUS_TPA, true)).toBe(
      "/pengurus/santri",
    );

    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const ahmad = await prisma.santri.findFirst({
      where: { namaLengkap: "Ahmad Fauzan" },
    });
    expect(ortuSiti).not.toBeNull();
    expect(ahmad).not.toBeNull();
    if (!ortuSiti || !ahmad) return;

    const crossFamily = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      requestedSantriId: ahmad.id,
    });
    expect(crossFamily).toEqual({ forbidden: true });
  });

  it("NFR-04 (AC-N04.1): arsip cadangan menyimpan dan memulihkan 100% catatan santri, iuran, presensi, dan hafalan", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpa-nfr04-"));
    tempDirs.push(tmpDir);

    const beforeCounts = {
      santri: await prisma.santri.count(),
      iuranBulanan: await prisma.iuranBulanan.count(),
      presensi: await prisma.presensi.count(),
      logHafalan: await prisma.logHafalan.count(),
    };

    const archive = await createBackupArchive({
      pemicu: PemicuCadangan.TERJADWAL,
      now: new Date("2026-12-09T23:59:00+07:00"),
      backupDir: tmpDir,
    });
    createdArchiveCodes.push(archive.kodeArsip);

    const file = await readBackupArchiveFile(archive.kodeArsip, tmpDir);
    expect(file).not.toBeNull();
    if (!file) return;

    const parsed = JSON.parse(file.content) as BackupSnapshotPayload;
    expect(parsed.data.santri).toHaveLength(beforeCounts.santri);
    expect(parsed.data.iuranBulanan).toHaveLength(beforeCounts.iuranBulanan);
    expect(parsed.data.presensi).toHaveLength(beforeCounts.presensi);
    expect(parsed.data.logHafalan).toHaveLength(beforeCounts.logHafalan);

    // Simulasikan kehilangan data operasional, lalu pulihkan 100% dari arsip JSON
    const restored = await restoreOperationalSnapshot(parsed);
    expect(restored).toEqual(beforeCounts);

    const afterCounts = {
      santri: await prisma.santri.count(),
      iuranBulanan: await prisma.iuranBulanan.count(),
      presensi: await prisma.presensi.count(),
      logHafalan: await prisma.logHafalan.count(),
    };
    expect(afterCounts).toEqual(beforeCounts);
  });

  it("NFR-05 (AC-N05.1): tidak ada fitur payment gateway maupun cetak rapor formal pada seluruh rute dan komponen", () => {
    const srcAppDir = path.resolve(process.cwd(), "src");
    const files = collectSourceFiles(srcAppDir);
    expect(files.length).toBeGreaterThan(0);

    const forbiddenPatterns = [
      /payment[\s_-]?gateway/i,
      /midtrans|xendit|stripe|snap\.pay/i,
      /cetak\s+rapor|rapor\s+formal/i,
    ];

    for (const filePath of files) {
      const content = fs.readFileSync(filePath, "utf-8");
      for (const pattern of forbiddenPatterns) {
        expect(
          pattern.test(content),
          `Ditemukan pola terlarang ${pattern} di ${filePath}`,
        ).toBe(false);
      }
    }
  });
});
