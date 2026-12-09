import { afterAll, describe, expect, it } from "vitest";
import { StatusIuran } from "@prisma/client";
import { getSystemNow, getWibDateString } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { getRekapIuran, upsertStatusIuran } from "@/lib/services/iuran";
import { getOrangTuaDashboard } from "@/lib/services/orangtua";
import {
  evaluasiPengingatOrangTua,
  evaluasiPengingatPengurus,
} from "@/lib/services/pengingat";
import { listTahunAjaran } from "@/lib/services/santri";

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

describe("UC-08 Memicu Pengingat Jatuh Tempo Iuran Bulanan", () => {
  it("AC-15.1: pada 28 November 2026, pengingat tampil di dasbor Orang Tua Siti Aisyah dan halaman Iuran Pengurus", async () => {
    const tgl28Nov = new Date("2026-11-28T10:00:00+07:00");
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const ta2026 = (await listTahunAjaran()).find(
      (ta) => ta.nama === "2026/2027",
    );
    expect(ortuSiti).not.toBeNull();
    expect(ta2026).toBeDefined();
    if (!ortuSiti || !ta2026) return;

    const dashSiti = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: tgl28Nov,
    });
    expect(dashSiti.forbidden).toBe(false);
    if (!dashSiti.forbidden) {
      expect(dashSiti.bulanBerjalan).toBe("2026-11");
      expect(dashSiti.statusIuranBulanIni).toBe(StatusIuran.BELUM_LUNAS);
      expect(dashSiti.tampilkanPengingatJatuhTempo).toBe(true);
    }

    const rekapPengurus = await getRekapIuran({
      tahunAjaranId: ta2026.id,
      bulan: "2026-11",
      now: tgl28Nov,
    });
    expect(rekapPengurus.totalBelumLunas).toBe(2);
    expect(rekapPengurus.tampilkanPeringatanJatuhTempo).toBe(true);
  });

  it("AC-15.2: pada 10 November 2026 (sebelum tanggal 25), status Belum Lunas tampil tetapi pengingat tidak tampil", async () => {
    const tgl10Nov = new Date("2026-11-10T10:00:00+07:00");
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const ta2026 = (await listTahunAjaran()).find(
      (ta) => ta.nama === "2026/2027",
    );
    expect(ortuSiti).not.toBeNull();
    expect(ta2026).toBeDefined();
    if (!ortuSiti || !ta2026) return;

    const dashSiti = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: tgl10Nov,
    });
    expect(dashSiti.forbidden).toBe(false);
    if (!dashSiti.forbidden) {
      expect(dashSiti.statusIuranBulanIni).toBe(StatusIuran.BELUM_LUNAS);
      expect(dashSiti.tampilkanPengingatJatuhTempo).toBe(false);
    }

    const rekapPengurus = await getRekapIuran({
      tahunAjaranId: ta2026.id,
      bulan: "2026-11",
      now: tgl10Nov,
    });
    expect(rekapPengurus.tampilkanPeringatanJatuhTempo).toBe(false);
  });

  it("AC-16.1: setelah Pengurus mengubah status Siti Aisyah menjadi Lunas pada 28 Nov 2026, pengingat hilang di dasbor Orang Tua", async () => {
    const tgl28Nov = new Date("2026-11-28T15:00:00+07:00");
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const siti = await prisma.santri.findFirst({
      where: { namaLengkap: "Siti Aisyah" },
    });
    expect(ortuSiti).not.toBeNull();
    expect(siti).not.toBeNull();
    if (!ortuSiti || !siti) return;

    // Sebelum dilunasi -> pengingat tampil
    const before = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: tgl28Nov,
    });
    expect(!before.forbidden && before.tampilkanPengingatJatuhTempo).toBe(true);

    // Pengurus mengubah status Siti Aisyah bulan November 2026 menjadi Lunas
    await upsertStatusIuran(
      { santriId: siti.id, bulan: "2026-11", status: StatusIuran.LUNAS },
      tgl28Nov,
    );

    // Orang Tua memuat ulang dasbor -> status Lunas & pengingat hilang
    const after = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: tgl28Nov,
    });
    expect(after.forbidden).toBe(false);
    if (!after.forbidden) {
      expect(after.statusIuranBulanIni).toBe(StatusIuran.LUNAS);
      expect(after.tampilkanPengingatJatuhTempo).toBe(false);
    }
  });

  it("mengevaluasi batas tanggal 24 vs 25 vs akhir bulan serta APP_SYSTEM_DATE secara akurat", () => {
    // Batas tanggal 24 pukul 23:59 WIB -> tidak aktif
    expect(
      evaluasiPengingatOrangTua({
        statusIuranBulanIni: StatusIuran.BELUM_LUNAS,
        now: new Date("2026-11-24T23:59:00+07:00"),
      }).aktif,
    ).toBe(false);

    // Batas tanggal 25 pukul 00:00 WIB -> aktif
    expect(
      evaluasiPengingatOrangTua({
        statusIuranBulanIni: StatusIuran.BELUM_LUNAS,
        now: new Date("2026-11-25T00:00:00+07:00"),
      }).aktif,
    ).toBe(true);

    // Hari terakhir bulan (28 Feb & 31 Des) -> aktif
    expect(
      evaluasiPengingatOrangTua({
        statusIuranBulanIni: StatusIuran.BELUM_LUNAS,
        now: new Date("2026-02-28T20:00:00+07:00"),
      }).aktif,
    ).toBe(true);
    expect(
      evaluasiPengingatPengurus({
        bulanDilihat: "2026-12",
        totalBelumLunas: 1,
        now: new Date("2026-12-31T20:00:00+07:00"),
      }).aktif,
    ).toBe(true);

    // Pengurus melihat bulan lampau (bukan bulan berjalan) -> tidak tampilkan banner
    expect(
      evaluasiPengingatPengurus({
        bulanDilihat: "2026-10",
        totalBelumLunas: 2,
        now: new Date("2026-11-28T10:00:00+07:00"),
      }).aktif,
    ).toBe(false);

    // Uji APP_SYSTEM_DATE override + fallback aman untuk nilai invalid
    const prev = process.env.APP_SYSTEM_DATE;
    try {
      process.env.APP_SYSTEM_DATE = "2026-11-28";
      expect(getWibDateString(getSystemNow())).toBe("2026-11-28");

      process.env.APP_SYSTEM_DATE = "tanggal-tidak-valid";
      expect(Number.isNaN(getSystemNow().getTime())).toBe(false);
    } finally {
      if (prev === undefined) {
        delete process.env.APP_SYSTEM_DATE;
      } else {
        process.env.APP_SYSTEM_DATE = prev;
      }
    }
  });
});
