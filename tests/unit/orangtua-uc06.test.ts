import { afterAll, describe, expect, it } from "vitest";
import { StatusIuran } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getOrangTuaDashboard } from "@/lib/services/orangtua";

afterAll(async () => {
  await prisma.$disconnect();
});

describe("UC-06 Memantau Presensi, Hafalan, dan Tagihan Iuran Anak", () => {
  it("AC-12.1: Orang Tua A (081398765432) hanya melihat data Siti Aisyah dan Orang Tua B (081234567890) hanya melihat data Ahmad Fauzan", async () => {
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const ortuAhmad = await prisma.pengguna.findUnique({
      where: { identifier: "081234567890" },
    });
    expect(ortuSiti).not.toBeNull();
    expect(ortuAhmad).not.toBeNull();
    if (!ortuSiti || !ortuAhmad) return;

    const dashSiti = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: new Date("2026-11-28T10:00:00+07:00"),
    });
    expect(dashSiti.forbidden).toBe(false);
    if (dashSiti.forbidden) return;

    expect(dashSiti.selectedSantri?.namaLengkap).toBe("Siti Aisyah");
    expect(dashSiti.santriList.map((s) => s.namaLengkap)).toEqual([
      "Siti Aisyah",
    ]);
    expect(dashSiti.statusIuranBulanIni).toBe(StatusIuran.BELUM_LUNAS);
    expect(dashSiti.riwayatPresensi.length).toBeGreaterThan(0);
    expect(dashSiti.riwayatHafalan[0]?.surahJilid).toBe("Iqra Jilid 3");

    const dashAhmad = await getOrangTuaDashboard({
      orangTuaId: ortuAhmad.id,
      now: new Date("2026-11-28T10:00:00+07:00"),
    });
    expect(dashAhmad.forbidden).toBe(false);
    if (dashAhmad.forbidden) return;

    expect(dashAhmad.selectedSantri?.namaLengkap).toBe("Ahmad Fauzan");
    expect(dashAhmad.statusIuranBulanIni).toBe(StatusIuran.LUNAS);
    expect(dashAhmad.riwayatHafalan[0]?.surahJilid).toBe("An-Naba");
  });

  it("AC-12.1 & AC-N02.1: menolak permintaan akses ID santri milik Orang Tua lain", async () => {
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const ahmad = await prisma.santri.findFirst({
      where: { namaLengkap: "Ahmad Fauzan" },
    });
    expect(ortuSiti).not.toBeNull();
    expect(ahmad).not.toBeNull();
    if (!ortuSiti || !ahmad) return;

    const blocked = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      requestedSantriId: ahmad.id,
    });
    expect(blocked).toEqual({ forbidden: true });
  });

  it("UC-06 Skenario Tidak Normal 1: santri baru Zaid tanpa catatan presensi & hafalan tampil utuh tanpa galat", async () => {
    const ortuZaid = await prisma.pengguna.findUnique({
      where: { identifier: "081900000001" },
    });
    expect(ortuZaid).not.toBeNull();
    if (!ortuZaid) return;

    const dashZaid = await getOrangTuaDashboard({
      orangTuaId: ortuZaid.id,
      now: new Date("2026-12-09T10:00:00+07:00"),
    });
    expect(dashZaid.forbidden).toBe(false);
    if (dashZaid.forbidden) return;

    expect(dashZaid.selectedSantri?.namaLengkap).toBe("Zaid");
    expect(dashZaid.presensiTerakhir).toBeNull();
    expect(dashZaid.riwayatPresensi).toHaveLength(0);
    expect(dashZaid.riwayatHafalan).toHaveLength(0);
  });

  it("FR-15 & FR-16: banner pengingat tampil hanya pada tanggal 25–akhir bulan saat status Belum Lunas", async () => {
    const ortuSiti = await prisma.pengguna.findUnique({
      where: { identifier: "081398765432" },
    });
    const ortuAhmad = await prisma.pengguna.findUnique({
      where: { identifier: "081234567890" },
    });
    expect(ortuSiti).not.toBeNull();
    expect(ortuAhmad).not.toBeNull();
    if (!ortuSiti || !ortuAhmad) return;

    const tgl28BelumLunas = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: new Date("2026-11-28T10:00:00+07:00"),
    });
    expect(
      !tgl28BelumLunas.forbidden &&
        tgl28BelumLunas.tampilkanPengingatJatuhTempo,
    ).toBe(true);

    const tgl10BelumLunas = await getOrangTuaDashboard({
      orangTuaId: ortuSiti.id,
      now: new Date("2026-11-10T10:00:00+07:00"),
    });
    expect(
      !tgl10BelumLunas.forbidden &&
        tgl10BelumLunas.tampilkanPengingatJatuhTempo,
    ).toBe(false);

    const tgl28Lunas = await getOrangTuaDashboard({
      orangTuaId: ortuAhmad.id,
      now: new Date("2026-11-28T10:00:00+07:00"),
    });
    expect(
      !tgl28Lunas.forbidden && tgl28Lunas.tampilkanPengingatJatuhTempo,
    ).toBe(false);
  });
});
