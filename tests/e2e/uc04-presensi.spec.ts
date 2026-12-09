import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const TEST_DATE = "2026-12-01";

test.afterAll(async () => {
  await prisma.presensi.deleteMany({
    where: { tanggal: TEST_DATE },
  });
  await prisma.$disconnect();
});

test.describe("UC-04 Mencatat Presensi Santri Metode Pengecualian", () => {
  test("AC-08.1, AC-09.1, AC-09.2, dan NFR-03: presensi pengecualian dan koreksi ulang", async ({
    page,
  }) => {
    // Login sebagai Pengajar
    await page.goto("/");
    await page.getByRole("tab", { name: "Pengajar" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengajar01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengajar123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);

    // Pilih tanggal 2026-12-01 (AC-08.1)
    await page.getByLabel("Tanggal Sesi").fill(TEST_DATE);
    await expect(page.getByTestId("ringkasan-presensi")).toContainText(
      "4 Hadir",
    );

    // AC-09.1: Ubah Siti Aisyah -> Sakit, Muhammad Rizky -> Izin
    await page
      .getByRole("group", { name: "Status presensi Siti Aisyah" })
      .getByRole("button", { name: "Sakit" })
      .click();
    await page
      .getByRole("group", { name: "Status presensi Muhammad Rizky" })
      .getByRole("button", { name: "Izin" })
      .click();

    await expect(page.getByTestId("ringkasan-presensi")).toHaveText(
      "Ringkasan: 2 Hadir, 1 Sakit, 1 Izin",
    );
    await page.getByRole("button", { name: "Simpan Presensi Kelas" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Presensi kelas berhasil disimpan.",
    );

    // AC-09.2: Koreksi ulang Siti Aisyah -> Hadir tanpa duplikasi
    await page
      .getByRole("group", { name: "Status presensi Siti Aisyah" })
      .getByRole("button", { name: "Hadir", exact: true })
      .click();
    await page.getByRole("button", { name: "Simpan Presensi Kelas" }).click();
    await expect(page.getByRole("status")).toContainText(
      "Pembaruan presensi kelas berhasil disimpan tanpa duplikasi.",
    );

    // Verifikasi responsivitas tanpa overflow horizontal (NFR-03)
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
