import { afterAll, describe, expect, it } from "vitest";
import { StatusIuran } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getRekapIuran, upsertStatusIuran } from "@/lib/services/iuran";
import { listTahunAjaran } from "@/lib/services/santri";
import { updateIuranSchema } from "@/lib/validators/iuran";

afterAll(async () => {
  // Kembalikan status iuran Siti Aisyah bulan 2026-11 ke kondisi awal seed
  const siti = await prisma.santri.findFirst({
    where: { namaLengkap: "Siti Aisyah" },
  });
  if (siti) {
    await prisma.iuranBulanan.upsert({
      where: { santriId_bulan: { santriId: siti.id, bulan: "2026-11" } },
      update: { status: StatusIuran.BELUM_LUNAS, tanggalPembaruan: null },
      create: {
        santriId: siti.id,
        bulan: "2026-11",
        status: StatusIuran.BELUM_LUNAS,
        tanggalPembaruan: null,
      },
    });
  }
  await prisma.$disconnect();
});

describe("UC-03 Mengelola Status dan Rekap Iuran Bulanan", () => {
  it("AC-07.1: filter Belum Lunas pada 2026/2027 November 2026 hanya menampilkan Siti Aisyah & Muhammad Rizky dengan total 2", async () => {
    const taList = await listTahunAjaran();
    const ta2026 = taList.find((ta) => ta.nama === "2026/2027");
    expect(ta2026).toBeDefined();
    if (!ta2026) return;

    const rekap = await getRekapIuran({
      tahunAjaranId: ta2026.id,
      bulan: "2026-11",
      statusFilter: "BELUM_LUNAS",
      now: new Date("2026-11-28T10:00:00+07:00"),
    });

    expect(rekap.totalBelumLunas).toBe(2);
    expect(rekap.items.map((i) => i.namaLengkap).sort()).toEqual([
      "Muhammad Rizky",
      "Siti Aisyah",
    ]);
    expect(rekap.items.every((i) => i.status === StatusIuran.BELUM_LUNAS)).toBe(
      true,
    );
    expect(rekap.tampilkanPeringatanJatuhTempo).toBe(true);
  });

  it("AC-07.2: jika seluruh santri sudah Lunas, filter Belum Lunas kosong dan Total Belum Lunas = 0", async () => {
    const taList = await listTahunAjaran();
    const ta2025 = taList.find((ta) => ta.nama === "2025/2026");
    expect(ta2025).toBeDefined();
    if (!ta2025) return;

    const rekap = await getRekapIuran({
      tahunAjaranId: ta2025.id,
      bulan: "2026-11",
      statusFilter: "BELUM_LUNAS",
      now: new Date("2026-11-28T10:00:00+07:00"),
    });

    expect(rekap.totalBelumLunas).toBe(0);
    expect(rekap.items).toHaveLength(0);
    expect(rekap.tampilkanPeringatanJatuhTempo).toBe(false);
  });

  it("AC-06.1 & AC-06.2: Tandai Lunas menyimpan status & tanggal pembaruan, lalu Ubah ke Belum Lunas mengembalikannya", async () => {
    const siti = await prisma.santri.findFirst({
      where: { namaLengkap: "Siti Aisyah" },
    });
    expect(siti).not.toBeNull();
    if (!siti) return;

    const waktuLunas = new Date("2026-12-09T11:05:00+07:00");
    const updatedLunas = await upsertStatusIuran(
      {
        santriId: siti.id,
        bulan: "2026-11",
        status: StatusIuran.LUNAS,
      },
      waktuLunas,
    );

    expect(updatedLunas.status).toBe(StatusIuran.LUNAS);
    expect(updatedLunas.tanggalPembaruan).toBe(waktuLunas.toISOString());

    // AC-06.2: Ubah kembali ke Belum Lunas
    const waktuBelum = new Date("2026-12-09T11:10:00+07:00");
    const updatedBelum = await upsertStatusIuran(
      {
        santriId: siti.id,
        bulan: "2026-11",
        status: StatusIuran.BELUM_LUNAS,
      },
      waktuBelum,
    );

    expect(updatedBelum.status).toBe(StatusIuran.BELUM_LUNAS);
    expect(updatedBelum.tanggalPembaruan).toBe(waktuBelum.toISOString());
  });

  it("validasi Zod menolak format bulan yang tidak valid", () => {
    expect(
      updateIuranSchema.safeParse({
        santriId: 1,
        bulan: "Nov-2026",
        status: StatusIuran.LUNAS,
      }).success,
    ).toBe(false);
  });
});
