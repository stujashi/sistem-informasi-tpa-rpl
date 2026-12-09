import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const TEST_WA = "081266669999";

test.afterAll(async () => {
  await prisma.santri.deleteMany({
    where: { nomorWaOrangTua: TEST_WA },
  });
  await prisma.pengguna.deleteMany({
    where: { identifier: TEST_WA },
  });
  await prisma.$disconnect();
});

test.describe("UC-02 Mengelola Data Santri dan Tahun Ajaran", () => {
  test("AC-05.1, AC-04.2, dan AC-04.1: filter Tahun Ajaran, validasi wajib, dan simpan santri baru", async ({
    page,
  }) => {
    // Login sebagai Pengurus TPA
    await page.goto("/");
    await page.getByRole("tab", { name: "Pengurus TPA" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengurus01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengurus123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();
    await expect(page).toHaveURL(/\/pengurus\/santri$/);

    // AC-05.1: Pilih filter Tahun Ajaran 2025/2026 -> tampil tepat 2 santri
    await page.getByLabel("Filter Tahun Ajaran").selectOption({ label: "2025/2026" });
    await expect(page.getByText("Budi Santoso")).toBeVisible();
    await expect(page.getByText("Aina Zahra")).toBeVisible();
    await expect(page.getByText("Ahmad Fauzan")).not.toBeVisible();

    // Kembali ke Tahun Ajaran 2026/2027
    await page.getByLabel("Filter Tahun Ajaran").selectOption({ label: "2026/2027" });
    await expect(page.getByText("Ahmad Fauzan")).toBeVisible();

    // AC-04.2: Kosongkan Nomor WA Orang Tua lalu tekan Simpan Data Santri
    await page.getByLabel("Nama Lengkap Santri *").fill("Nadia Putri");
    await page.getByLabel("Asal Sekolah / Daerah *").fill("SDN 07");
    await page.getByLabel("Alamat Tempat Tinggal *").fill("Jl. Cemara No. 2");
    await page
      .getByLabel("Alasan Masuk TPA *")
      .fill("Ingin lancar membaca Al-Qur'an");
    await page.getByLabel("Nomor WhatsApp Orang Tua *").fill("");
    await page.getByRole("button", { name: "Simpan Data Santri" }).click();

    await expect(page.getByRole("alert")).toContainText(
      "Seluruh kolom wajib harus diisi.",
    );
    await expect(page.getByLabel("Nomor WhatsApp Orang Tua *")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    // Isian sebelumnya tetap dipertahankan
    await expect(page.getByLabel("Nama Lengkap Santri *")).toHaveValue(
      "Nadia Putri",
    );

    // AC-04.1: Lengkapi Nomor WA lalu simpan -> langsung muncul di tabel 2026/2027
    await page.getByLabel("Nomor WhatsApp Orang Tua *").fill(TEST_WA);
    await page.getByRole("button", { name: "Simpan Data Santri" }).click();

    await expect(page.getByRole("status")).toContainText("Nadia Putri");
    await expect(page.getByRole("cell", { name: "Nadia Putri" })).toBeVisible();
  });
});
