import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const TEST_AYAT = "Ayat 1-20 (Uji E2E)";

test.afterAll(async () => {
  await prisma.logHafalan.deleteMany({
    where: { ayatHalaman: TEST_AYAT },
  });
  await prisma.$disconnect();
});

test.describe("UC-05 Melihat Riwayat dan Mencatat Log Hafalan Harian", () => {
  test("AC-10.1, AC-10.2, AC-11.2, dan AC-11.1: riwayat terakhir, validasi wajib, dan simpan log baru", async ({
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

    await page.getByRole("link", { name: "Log Hafalan" }).click();
    await expect(page).toHaveURL(/\/pengajar\/hafalan$/);

    // AC-10.1: Ahmad Fauzan menampilkan riwayat terakhir 30 Nov 2026 — An-Naba — Ayat 1-15 — Mengulang
    await page.getByLabel("Pilih Santri").selectOption({ label: "Ahmad Fauzan" });
    const firstRow = page
      .getByTestId("tabel-riwayat-hafalan")
      .locator("tbody tr")
      .first();
    await expect(firstRow).toContainText("An-Naba");
    await expect(firstRow).toContainText("Ayat 1-15");
    await expect(firstRow).toContainText("Mengulang");

    // AC-10.2: Zaid menampilkan "Belum ada riwayat hafalan"
    await page.getByLabel("Pilih Santri").selectOption({ label: "Zaid" });
    await expect(page.getByTestId("riwayat-kosong")).toHaveText(
      "Belum ada riwayat hafalan",
    );

    // Kembali ke Ahmad Fauzan untuk AC-11.2 & AC-11.1
    await page.getByLabel("Pilih Santri").selectOption({ label: "Ahmad Fauzan" });

    // AC-11.2: Simpan tanpa mengisi kolom wajib -> ditolak
    await page.getByRole("button", { name: "Simpan Log Hafalan" }).click();
    await expect(page.getByRole("alert")).toContainText(
      "Nama Surah/Jilid, Ayat/Halaman, dan Status wajib diisi.",
    );

    // AC-11.1: Isi lengkap & simpan -> langsung muncul di baris teratas
    await page.getByLabel("Nama Surah / Jilid *").fill("An-Naba");
    await page.getByLabel("Ayat / Halaman *").fill(TEST_AYAT);
    await page
      .getByRole("group", { name: "Status Capaian" })
      .getByRole("button", { name: "Lancar" })
      .click();
    await page.getByRole("button", { name: "Simpan Log Hafalan" }).click();

    await expect(page.getByRole("status")).toContainText(
      "Log hafalan berhasil disimpan.",
    );
    const updatedFirstRow = page
      .getByTestId("tabel-riwayat-hafalan")
      .locator("tbody tr")
      .first();
    await expect(updatedFirstRow).toContainText("An-Naba");
    await expect(updatedFirstRow).toContainText(TEST_AYAT);
    await expect(updatedFirstRow).toContainText("Lancar");

    // Verifikasi responsivitas (NFR-03)
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
