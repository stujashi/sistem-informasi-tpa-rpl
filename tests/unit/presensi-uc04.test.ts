import { afterAll, describe, expect, it } from "vitest";
import { StatusPresensi } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  getPresensiKelas,
  savePresensiKelas,
} from "@/lib/services/presensi";
import { listTahunAjaran } from "@/lib/services/santri";

const TEST_DATE_MAIN = "2026-12-01";
const TEST_DATE_ALT = "2026-12-02";

afterAll(async () => {
  // Bersihkan data uji agar tanggal 2026-12-01 kembali siap untuk uji manual AC-08.1/AC-09.1
  await prisma.presensi.deleteMany({
    where: { tanggal: { in: [TEST_DATE_MAIN, TEST_DATE_ALT] } },
  });
  await prisma.$disconnect();
});

describe("UC-04 Mencatat Presensi Santri Metode Pengecualian", () => {
  it("AC-08.1: seluruh santri pada tanggal 2026-12-01 Tahun Ajaran 2026/2027 berstatus bawaan Hadir", async () => {
    const taList = await listTahunAjaran();
    const ta2026 = taList.find((ta) => ta.nama === "2026/2027");
    expect(ta2026).toBeDefined();
    if (!ta2026) return;

    const initial = await getPresensiKelas({
      tahunAjaranId: ta2026.id,
      tanggal: TEST_DATE_MAIN,
    });

    expect(initial.sudahTersimpan).toBe(false);
    expect(initial.items.length).toBeGreaterThan(0);
    expect(initial.items.every((i) => i.status === StatusPresensi.HADIR)).toBe(
      true,
    );
    expect(initial.ringkasan.HADIR).toBe(initial.items.length);
  });

  it("AC-09.1 & AC-09.2: menyimpan pengecualian Sakit/Izin, sisanya Hadir, lalu koreksi ulang tanpa duplikasi", async () => {
    const taList = await listTahunAjaran();
    const ta2026 = taList.find((ta) => ta.nama === "2026/2027");
    expect(ta2026).toBeDefined();
    if (!ta2026) return;

    const initial = await getPresensiKelas({
      tahunAjaranId: ta2026.id,
      tanggal: TEST_DATE_MAIN,
    });
    const siti = initial.items.find((i) => i.namaLengkap === "Siti Aisyah");
    const rizky = initial.items.find((i) => i.namaLengkap === "Muhammad Rizky");
    expect(siti).toBeDefined();
    expect(rizky).toBeDefined();
    if (!siti || !rizky) return;

    // AC-09.1: Hanya tandai pengecualian Siti (Sakit) & Rizky (Izin); sisanya otomatis Hadir
    const saved = await savePresensiKelas({
      tahunAjaranId: ta2026.id,
      tanggal: TEST_DATE_MAIN,
      entries: [
        { santriId: siti.santriId, status: StatusPresensi.SAKIT },
        { santriId: rizky.santriId, status: StatusPresensi.IZIN },
      ],
    });

    expect(saved.isUpdate).toBe(false);
    expect(saved.sudahTersimpan).toBe(true);
    expect(saved.ringkasan.SAKIT).toBe(1);
    expect(saved.ringkasan.IZIN).toBe(1);
    expect(saved.ringkasan.HADIR).toBe(initial.items.length - 2);

    // AC-09.2: Koreksi ulang tanggal sama (ubah Siti ke Hadir) tanpa membuat baris ganda
    const updated = await savePresensiKelas({
      tahunAjaranId: ta2026.id,
      tanggal: TEST_DATE_MAIN,
      entries: [
        { santriId: siti.santriId, status: StatusPresensi.HADIR },
        { santriId: rizky.santriId, status: StatusPresensi.IZIN },
      ],
    });

    expect(updated.isUpdate).toBe(true);
    expect(updated.ringkasan.SAKIT).toBe(0);
    expect(updated.ringkasan.IZIN).toBe(1);
    expect(updated.ringkasan.HADIR).toBe(initial.items.length - 1);

    const dbCount = await prisma.presensi.count({
      where: {
        tanggal: TEST_DATE_MAIN,
        santri: { tahunAjaranId: ta2026.id },
      },
    });
    expect(dbCount).toBe(initial.items.length);
  });

  it("Skenario Alternatif 1: menyimpan langsung tanpa mengubah pengecualian merekam seluruh santri sebagai Hadir", async () => {
    const taList = await listTahunAjaran();
    const ta2026 = taList.find((ta) => ta.nama === "2026/2027");
    expect(ta2026).toBeDefined();
    if (!ta2026) return;

    const saved = await savePresensiKelas({
      tahunAjaranId: ta2026.id,
      tanggal: TEST_DATE_ALT,
      entries: [],
    });

    expect(saved.ringkasan.HADIR).toBe(saved.items.length);
    expect(saved.ringkasan.TIDAK_HADIR).toBe(0);
    expect(saved.ringkasan.SAKIT).toBe(0);
    expect(saved.ringkasan.IZIN).toBe(0);
  });
});
