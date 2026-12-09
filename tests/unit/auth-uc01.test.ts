import { afterAll, describe, expect, it } from "vitest";
import { Peran } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import {
  getHomePathByRole,
  recordParentConsent,
  verifyCredentials,
} from "@/lib/auth";
import { AUTH_ERROR_MESSAGE, consentSchema, loginSchema } from "@/lib/validators/auth";

afterAll(async () => {
  // Kembalikan akun Siti Aisyah (081398765432) ke kondisi awal seed (belum consent)
  await prisma.pengguna.updateMany({
    where: { identifier: "081398765432" },
    data: {
      persetujuanDataDisetujui: false,
      tanggalPersetujuan: null,
    },
  });
  await prisma.$disconnect();
});

describe("UC-01 Masuk ke Sistem dan Menyetujui Kebijakan Data", () => {
  it("AC-01.1: mengarahkan Pengurus TPA (pengurus01) dan Pengajar (pengajar01) ke beranda sesuai peran", async () => {
    const pengurus = await verifyCredentials({
      peran: Peran.PENGURUS_TPA,
      identifier: "pengurus01",
      kataSandi: "pengurus123",
    });
    expect(pengurus.ok).toBe(true);
    if (pengurus.ok) {
      expect(pengurus.redirectTo).toBe("/pengurus/santri");
      expect(pengurus.user.peran).toBe(Peran.PENGURUS_TPA);
    }

    const pengajar = await verifyCredentials({
      peran: Peran.PENGAJAR,
      identifier: "pengajar01",
      kataSandi: "pengajar123",
    });
    expect(pengajar.ok).toBe(true);
    if (pengajar.ok) {
      expect(pengajar.redirectTo).toBe("/pengajar/presensi");
      expect(pengajar.user.peran).toBe(Peran.PENGAJAR);
    }
  });

  it("AC-01.2: Orang Tua yang sudah menyetujui (081234567890) langsung diarahkan ke /orangtua", async () => {
    const result = await verifyCredentials({
      peran: Peran.ORANG_TUA,
      identifier: "081234567890",
      kataSandi: "123456",
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.user.persetujuanDataDisetujui).toBe(true);
      expect(result.redirectTo).toBe("/orangtua");
    }
  });

  it("AC-02.1: menolak nomor WA tidak terdaftar, kata sandi salah, atau tab peran tidak cocok", async () => {
    const unregistered = await verifyCredentials({
      peran: Peran.ORANG_TUA,
      identifier: "089999999999",
      kataSandi: "123456",
    });
    expect(unregistered).toEqual({ ok: false, error: AUTH_ERROR_MESSAGE });

    const wrongPassword = await verifyCredentials({
      peran: Peran.PENGURUS_TPA,
      identifier: "pengurus01",
      kataSandi: "salah-total",
    });
    expect(wrongPassword).toEqual({ ok: false, error: AUTH_ERROR_MESSAGE });

    const wrongRoleTab = await verifyCredentials({
      peran: Peran.PENGAJAR,
      identifier: "pengurus01",
      kataSandi: "pengurus123",
    });
    expect(wrongRoleTab).toEqual({ ok: false, error: AUTH_ERROR_MESSAGE });
  });

  it("AC-03.1: Orang Tua login pertama (081398765432) diarahkan ke /persetujuan dan setelah setuju tercatat beserta tanggalnya", async () => {
    const loginFirst = await verifyCredentials({
      peran: Peran.ORANG_TUA,
      identifier: "081398765432",
      kataSandi: "123456",
    });

    expect(loginFirst.ok).toBe(true);
    if (!loginFirst.ok) return;

    expect(loginFirst.user.persetujuanDataDisetujui).toBe(false);
    expect(loginFirst.redirectTo).toBe("/persetujuan");

    const consentTime = new Date("2026-12-01T15:30:00+07:00");
    const updated = await recordParentConsent(loginFirst.user.id, consentTime);
    expect(updated.persetujuanDataDisetujui).toBe(true);
    expect(updated.tanggalPersetujuan?.toISOString()).toBe(
      consentTime.toISOString(),
    );
    expect(
      getHomePathByRole(updated.peran, updated.persetujuanDataDisetujui),
    ).toBe("/orangtua");
  });

  it("AC-03.2 & validasi Zod: menolak persetujuan jika kotak centang tidak bernilai true", () => {
    expect(consentSchema.safeParse({ disetujui: false }).success).toBe(false);
    expect(consentSchema.safeParse({ disetujui: true }).success).toBe(true);
    expect(
      loginSchema.safeParse({
        peran: Peran.ORANG_TUA,
        identifier: "",
        kataSandi: "",
      }).success,
    ).toBe(false);
  });
});
