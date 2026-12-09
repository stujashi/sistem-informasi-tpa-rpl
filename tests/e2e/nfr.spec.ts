import { expect, test } from "@playwright/test";

test.describe("Verifikasi NFR-02, NFR-03, dan NFR-05 pada Peramban", () => {
  test("AC-N03.1 & AC-N05.1: seluruh halaman utama tampil utuh tanpa overflow horizontal dan bebas fitur terlarang", async ({
    page,
  }) => {
    const checkNoOverflowAndNoForbidden = async () => {
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(hasOverflow).toBe(false);

      const bodyText = await page.locator("body").innerText();
      expect(bodyText).not.toMatch(/payment gateway|cetak rapor|bayar online/i);
    };

    // 1. Halaman Masuk (/)
    await page.goto("/");
    await checkNoOverflowAndNoForbidden();

    // 2. Pengajar: Presensi Kelas & Log Hafalan + cek AC-N02.2
    await page.getByRole("tab", { name: "Pengajar" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengajar01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengajar123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);
    await checkNoOverflowAndNoForbidden();

    await page.getByRole("link", { name: "Log Hafalan" }).click();
    await expect(page).toHaveURL(/\/pengajar\/hafalan$/);
    await checkNoOverflowAndNoForbidden();

    // AC-N02.2: Pengajar ditolak membuka halaman Pengurus
    await page.goto("/pengurus/santri");
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);
    await page.goto("/pengurus/iuran");
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);
    await page.goto("/pengurus/pencadangan");
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);

    await page.getByRole("button", { name: "Keluar" }).click();

    // 3. Orang Tua: Dasbor Pemantauan
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081234567890");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await expect(page).toHaveURL(/\/orangtua$/);
    await checkNoOverflowAndNoForbidden();

    // AC-N02.2: Orang Tua ditolak membuka halaman Pengurus
    await page.goto("/pengurus/iuran");
    await expect(page).toHaveURL(/\/orangtua$/);
  });
});
