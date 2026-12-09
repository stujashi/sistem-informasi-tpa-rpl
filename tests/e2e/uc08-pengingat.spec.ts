import { expect, test } from "@playwright/test";
import { PrismaClient, StatusIuran } from "@prisma/client";

const prisma = new PrismaClient();

test.afterAll(async () => {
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

test.describe("UC-08 Memicu Pengingat Jatuh Tempo Iuran Bulanan", () => {
  test("AC-15.1 & AC-16.1: alur pengingat jatuh tempo saat APP_SYSTEM_DATE=2026-11-28", async ({
    browser,
  }) => {
    // Catatan: E2E ini memverifikasi banner pengingat saat server dijalankan dengan APP_SYSTEM_DATE=2026-11-28
    test.skip(
      process.env.APP_SYSTEM_DATE !== "2026-11-28",
      "Jalankan dengan APP_SYSTEM_DATE=2026-11-28 untuk uji E2E AC-15.1 dan AC-16.1.",
    );

    const ortuCtx = await browser.newContext();
    const pengurusCtx = await browser.newContext();
    const ortuPage = await ortuCtx.newPage();
    const pengurusPage = await pengurusCtx.newPage();

    // Pastikan akun Orang Tua Siti sudah consent untuk skenario AC-15.1/AC-16.1
    await prisma.pengguna.updateMany({
      where: { identifier: "081398765432" },
      data: {
        persetujuanDataDisetujui: true,
        tanggalPersetujuan: new Date("2026-11-01T08:00:00+07:00"),
      },
    });

    // 1. Orang Tua Siti Aisyah membuka dasbor -> banner pengingat tampil
    await ortuPage.goto("/");
    await ortuPage
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081398765432");
    await ortuPage.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await ortuPage.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await expect(ortuPage).toHaveURL(/\/orangtua$/);
    await expect(
      ortuPage.getByTestId("banner-pengingat-iuran"),
    ).toContainText("November 2026");

    // 2. Pengurus TPA membuka Iuran Bulanan -> banner peringatan tampil, lalu Tandai Lunas Siti Aisyah
    await pengurusPage.goto("/");
    await pengurusPage.getByRole("tab", { name: "Pengurus TPA" }).click();
    await pengurusPage
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengurus01");
    await pengurusPage.getByLabel("Kata Sandi / Kode Akses").fill("pengurus123");
    await pengurusPage.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await pengurusPage.getByRole("link", { name: "Iuran Bulanan" }).click();
    await expect(
      pengurusPage.getByTestId("banner-peringatan-pengurus"),
    ).toBeVisible();

    const sitiRow = pengurusPage.locator("tr", { hasText: "Siti Aisyah" });
    await sitiRow.getByRole("button", { name: "Tandai Lunas" }).click();
    await expect(sitiRow.getByText("Lunas", { exact: true })).toBeVisible();

    // 3. AC-16.1: Orang Tua memuat ulang dasbor -> status Lunas & banner hilang
    await ortuPage.reload();
    await expect(ortuPage.getByTestId("kartu-status-iuran")).toContainText(
      "Lunas",
    );
    await expect(
      ortuPage.getByTestId("banner-pengingat-iuran"),
    ).not.toBeVisible();

    await ortuCtx.close();
    await pengurusCtx.close();
  });
});
