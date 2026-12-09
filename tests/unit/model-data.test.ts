import { afterAll, describe, expect, it } from "vitest";
import { Peran, PrismaClient, StatusHafalan, StatusIuran } from "@prisma/client";
import { isDalamRentangJatuhTempo } from "@/lib/date";

const prisma = new PrismaClient();

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Verifikasi Model Data & Data Contoh (Seed) sesuai SRS", () => {
  it("memuat akun Pengurus TPA, Pengajar, dan Orang Tua sesuai AC-01.1, AC-01.2, AC-03.1", async () => {
    const pengurus = await prisma.pengguna.findUnique({
      where: { identifier: "pengurus01" },
    });
    const pengajar = await prisma.pengguna.findUnique({
      where: { identifier: "pengajar01" },
    });
    const ortuAhmad = await prisma.pengguna.findUnique({
      where: { identifier: "081234567890" },
    });
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });

    expect(pengurus?.peran).toBe(Peran.PENGURUS_TPA);
    expect(pengajar?.peran).toBe(Peran.PENGAJAR);
    expect(ortuAhmad?.peran).toBe(Peran.ORANG_TUA);
    expect(ortuAhmad?.persetujuanDataDisetujui).toBe(true);
    expect(ortuSiti?.peran).toBe(Peran.ORANG_TUA);
    expect(ortuSiti?.persetujuanDataDisetujui).toBe(false);
  });

  it("memisahkan data santri per Tahun Ajaran (AC-05.1)", async () => {
    const santri2025 = await prisma.santri.findMany({
      where: { tahunAjaran: { nama: "2025/2026" } },
    });
    const santri2026 = await prisma.santri.findMany({
      where: { tahunAjaran: { nama: "2026/2027" } },
    });

    expect(santri2025).toHaveLength(2);
    expect(santri2026).toHaveLength(4);
  });

  it("menyediakan tepat 2 santri Belum Lunas pada November 2026 di 2026/2027 (AC-07.1)", async () => {
    const belumLunas = await prisma.iuranBulanan.findMany({
      where: {
        bulan: "2026-11",
        status: StatusIuran.BELUM_LUNAS,
        santri: { tahunAjaran: { nama: "2026/2027" } },
      },
      include: { santri: true },
    });

    const namaList = belumLunas.map((i) => i.santri.namaLengkap).sort();
    expect(namaList).toEqual(["Muhammad Rizky", "Siti Aisyah"]);
  });

  it("menyediakan log hafalan terakhir Ahmad Fauzan (AC-10.1) dan Zaid tanpa log (AC-10.2)", async () => {
    const logAhmad = await prisma.logHafalan.findFirst({
      where: { santri: { namaLengkap: "Ahmad Fauzan" } },
      orderBy: [{ tanggal: "desc" }, { createdAt: "desc" }],
    });
    const logZaid = await prisma.logHafalan.findMany({
      where: { santri: { namaLengkap: "Zaid" } },
    });

    expect(logAhmad?.surahJilid).toBe("An-Naba");
    expect(logAhmad?.ayatHalaman).toBe("Ayat 1-15");
    expect(logAhmad?.status).toBe(StatusHafalan.MENGULANG);
    expect(logZaid).toHaveLength(0);
  });

  it("mengevaluasi rentang pengingat jatuh tempo tanggal 25–akhir bulan WIB (AC-15.1, AC-15.2)", () => {
    expect(isDalamRentangJatuhTempo(new Date("2026-11-28T10:00:00+07:00"))).toBe(
      true,
    );
    expect(isDalamRentangJatuhTempo(new Date("2026-11-10T10:00:00+07:00"))).toBe(
      false,
    );
  });
});
