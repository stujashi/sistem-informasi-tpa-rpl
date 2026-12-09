import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { PemicuCadangan, StatusCadangan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  buildFullJsonExport,
  buildIuranPresensiCsv,
  createBackupArchive,
  readBackupArchiveFile,
} from "@/lib/services/backup";

const createdArchiveCodes: string[] = [];
const tempDirs: string[] = [];

afterAll(async () => {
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

describe("UC-07 Mencadangkan Data Iuran dan Presensi", () => {
  it("AC-13.1 & AC-N04.1: membuat arsip manual & terjadwal yang memuat 100% data 4 entitas", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpa-backup-test-"));
    tempDirs.push(tmpDir);

    const [santriCount, iuranCount, presensiCount, hafalanCount] =
      await Promise.all([
        prisma.santri.count(),
        prisma.iuranBulanan.count(),
        prisma.presensi.count(),
        prisma.logHafalan.count(),
      ]);

    const manualArchive = await createBackupArchive({
      pemicu: PemicuCadangan.MANUAL,
      now: new Date("2026-12-09T16:10:00+07:00"),
      backupDir: tmpDir,
    });
    createdArchiveCodes.push(manualArchive.kodeArsip);

    expect(manualArchive.kodeArsip).toMatch(/^BKP-20261209-1610/);
    expect(manualArchive.pemicu).toBe(PemicuCadangan.MANUAL);
    expect(manualArchive.status).toBe(StatusCadangan.TERSIMPAN);

    const file = await readBackupArchiveFile(manualArchive.kodeArsip, tmpDir);
    expect(file).not.toBeNull();
    if (!file) return;

    const parsed = JSON.parse(file.content) as {
      data: {
        santri: unknown[];
        iuranBulanan: unknown[];
        presensi: unknown[];
        logHafalan: unknown[];
      };
    };

    expect(parsed.data.santri).toHaveLength(santriCount);
    expect(parsed.data.iuranBulanan).toHaveLength(iuranCount);
    expect(parsed.data.presensi).toHaveLength(presensiCount);
    expect(parsed.data.logHafalan).toHaveLength(hafalanCount);

    // Uji pemicu terjadwal 23:59 WIB
    const scheduledArchive = await createBackupArchive({
      pemicu: PemicuCadangan.TERJADWAL,
      now: new Date("2026-12-09T23:59:00+07:00"),
      backupDir: tmpDir,
    });
    createdArchiveCodes.push(scheduledArchive.kodeArsip);

    expect(scheduledArchive.kodeArsip).toMatch(/^BKP-20261209-2359/);
    expect(scheduledArchive.pemicu).toBe(PemicuCadangan.TERJADWAL);
    expect(scheduledArchive.status).toBe(StatusCadangan.TERSIMPAN);
  });

  it("AC-14.1: menghasilkan berkas CSV (iuran & presensi) dan JSON lengkap yang tidak kosong", async () => {
    const csv = await buildIuranPresensiCsv(
      new Date("2026-12-09T11:20:00+07:00"),
    );
    expect(csv.filename).toBe("iuran-presensi-20261209.csv");
    expect(csv.content).toContain("jenis_data,id_catatan");
    expect(csv.content).toContain("IURAN,");
    expect(csv.content).toContain("PRESENSI,");

    const jsonExport = await buildFullJsonExport(
      new Date("2026-12-09T11:20:00+07:00"),
    );
    expect(jsonExport.filename).toBe("arsip-lengkap-20261209.json");
    const parsed = JSON.parse(jsonExport.content) as {
      data: { santri: unknown[]; iuranBulanan: unknown[]; presensi: unknown[] };
    };
    expect(parsed.data.santri.length).toBeGreaterThan(0);
    expect(parsed.data.iuranBulanan.length).toBeGreaterThan(0);
    expect(parsed.data.presensi.length).toBeGreaterThan(0);
  });

  it("UC-07 Skenario Tidak Normal 1: kegagalan tulis berkas dicatat status GAGAL tanpa mengubah data operasional", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "tpa-fail-test-"));
    tempDirs.push(tmpDir);

    // Buat file biasa lalu jadikan sebagai path direktori agar writeFileSync/mkdirSync gagal
    const blockingFilePath = path.join(tmpDir, "bukan-direktori");
    fs.writeFileSync(blockingFilePath, "block", "utf-8");

    const santriBefore = await prisma.santri.count();

    const failedArchive = await createBackupArchive({
      pemicu: PemicuCadangan.MANUAL,
      now: new Date("2026-12-09T17:00:00+07:00"),
      backupDir: blockingFilePath,
    });
    createdArchiveCodes.push(failedArchive.kodeArsip);

    expect(failedArchive.status).toBe(StatusCadangan.GAGAL);
    expect(failedArchive.namaBerkas).toBeNull();
    expect(failedArchive.keteranganGagal).toBeTruthy();

    const santriAfter = await prisma.santri.count();
    expect(santriAfter).toBe(santriBefore);
  });
});
