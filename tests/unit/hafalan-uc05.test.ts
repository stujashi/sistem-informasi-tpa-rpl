import { afterAll, describe, expect, it } from "vitest";
import { StatusHafalan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  createLogHafalan,
  listLogHafalanBySantri,
} from "@/lib/services/hafalan";
import {
  createLogHafalanSchema,
  extractHafalanFieldErrors,
} from "@/lib/validators/hafalan";

const createdLogIds: number[] = [];

afterAll(async () => {
  if (createdLogIds.length > 0) {
    await prisma.logHafalan.deleteMany({
      where: { id: { in: createdLogIds } },
    });
  }
  await prisma.$disconnect();
});

describe("UC-05 Melihat Riwayat dan Mencatat Log Hafalan Harian", () => {
  it("AC-10.1: riwayat paling akhir Ahmad Fauzan adalah 30 Nov 2026 — An-Naba — Ayat 1-15 — Mengulang", async () => {
    const ahmad = await prisma.santri.findFirst({
      where: { namaLengkap: "Ahmad Fauzan" },
    });
    expect(ahmad).not.toBeNull();
    if (!ahmad) return;

    const riwayat = await listLogHafalanBySantri(ahmad.id);
    expect(riwayat.length).toBeGreaterThanOrEqual(1);
    expect(riwayat[0].tanggal).toBe("2026-11-30");
    expect(riwayat[0].surahJilid).toBe("An-Naba");
    expect(riwayat[0].ayatHalaman).toBe("Ayat 1-15");
    expect(riwayat[0].status).toBe(StatusHafalan.MENGULANG);
  });

  it("AC-10.2: santri baru Zaid belum memiliki riwayat hafalan", async () => {
    const zaid = await prisma.santri.findFirst({
      where: { namaLengkap: "Zaid" },
    });
    expect(zaid).not.toBeNull();
    if (!zaid) return;

    const riwayat = await listLogHafalanBySantri(zaid.id);
    expect(riwayat).toHaveLength(0);
  });

  it("AC-11.1: menambah log hafalan baru langsung menempatkannya di posisi teratas riwayat santri", async () => {
    const ahmad = await prisma.santri.findFirst({
      where: { namaLengkap: "Ahmad Fauzan" },
    });
    expect(ahmad).not.toBeNull();
    if (!ahmad) return;

    const tanggalUji = new Date("2026-12-01T16:15:00+07:00");
    const created = await createLogHafalan(
      {
        santriId: ahmad.id,
        surahJilid: "An-Naba",
        ayatHalaman: "Ayat 1-20",
        status: StatusHafalan.LANCAR,
      },
      tanggalUji,
    );
    createdLogIds.push(created.id);

    expect(created.tanggal).toBe("2026-12-01");
    expect(created.status).toBe(StatusHafalan.LANCAR);

    const riwayat = await listLogHafalanBySantri(ahmad.id);
    expect(riwayat[0].id).toBe(created.id);
    expect(riwayat[0].surahJilid).toBe("An-Naba");
    expect(riwayat[0].ayatHalaman).toBe("Ayat 1-20");
    expect(riwayat[0].status).toBe(StatusHafalan.LANCAR);
  });

  it("AC-11.2: menolak penyimpanan bila Surah/Jilid, Ayat/Halaman, atau Status kosong", () => {
    const parsed = createLogHafalanSchema.safeParse({
      santriId: 1,
      surahJilid: "",
      ayatHalaman: "",
      status: undefined,
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      const errors = extractHafalanFieldErrors(parsed.error);
      expect(errors.surahJilid).toBeDefined();
      expect(errors.ayatHalaman).toBeDefined();
      expect(errors.status).toBeDefined();
    }
  });
});
