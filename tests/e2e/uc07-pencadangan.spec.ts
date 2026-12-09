import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { PemicuCadangan, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.afterAll(async () => {
  const manualBackups = await prisma.arsipCadangan.findMany({
    where: { pemicu: PemicuCadangan.MANUAL },
  });
  const backupDir = path.resolve(process.cwd(), process.env.BACKUP_DIR || "./backups");
  for (const item of manualBackups) {
    if (item.namaBerkas) {
      fs.rmSync(path.join(backupDir, item.namaBerkas), { force: true });
    }
  }
  await prisma.arsipCadangan.deleteMany({
    where: { pemicu: PemicuCadangan.MANUAL },
  });
  await prisma.$disconnect();
});

test.describe("UC-07 Mencadangkan Data Iuran dan Presensi", () => {
  test("AC-13.2: Pengajar ditolak mengakses halaman dan API Pencadangan Data", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Pengajar" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengajar01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengajar123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);

    // Coba buka halaman Pencadangan -> diarahkan kembali ke beranda Pengajar
    await page.goto("/pengurus/pencadangan");
    await expect(page).toHaveURL(/\/pengajar\/presensi$/);

    // Coba akses API Pencadangan -> HTTP 403
    const apiRes = await page.request.get("/api/pencadangan");
    expect(apiRes.status()).toBe(403);
  });

  test("AC-13.1 & AC-14.1: Pengurus TPA membuat cadangan manual dan mengunduh CSV serta JSON", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Pengurus TPA" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengurus01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengurus123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await page.getByRole("link", { name: "Pencadangan" }).click();
    await expect(page).toHaveURL(/\/pengurus\/pencadangan$/);

    const rowsBefore = await page
      .getByTestId("tabel-arsip-cadangan")
      .locator("tbody tr")
      .count();

    // AC-13.1: Buat cadangan manual
    await page
      .getByRole("button", { name: "Buat Cadangan Manual Sekarang" })
      .click();
    await expect(page.getByRole("status")).toContainText("berhasil dibuat");

    const rowsAfter = await page
      .getByTestId("tabel-arsip-cadangan")
      .locator("tbody tr")
      .count();
    expect(rowsAfter).toBe(rowsBefore + 1);

    // AC-14.1: Verifikasi respons unduh CSV dan JSON tidak kosong
    const csvRes = await page.request.get("/api/pencadangan/export?format=csv");
    expect(csvRes.status()).toBe(200);
    const csvText = await csvRes.text();
    expect(csvText).toContain("IURAN,");
    expect(csvText).toContain("PRESENSI,");

    const jsonRes = await page.request.get(
      "/api/pencadangan/export?format=json",
    );
    expect(jsonRes.status()).toBe(200);
    const jsonData = (await jsonRes.json()) as {
      data: { santri: unknown[]; iuranBulanan: unknown[]; presensi: unknown[] };
    };
    expect(jsonData.data.santri.length).toBeGreaterThan(0);
  });
});
