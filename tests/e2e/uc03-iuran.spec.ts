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

test.describe("UC-03 Mengelola Status dan Rekap Iuran Bulanan", () => {
  test("AC-07.1, AC-07.2, AC-06.1, dan AC-06.2: filter penunggak serta ubah status iuran", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Pengurus TPA" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengurus01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengurus123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await page.getByRole("link", { name: "Iuran Bulanan" }).click();
    await expect(page).toHaveURL(/\/pengurus\/iuran$/);

    // Pilih Tahun Ajaran 2026/2027 & Bulan November 2026
    await page
      .getByLabel("Filter Tahun Ajaran")
      .selectOption({ label: "2026/2027" });
    await page.getByLabel("Filter Bulan").selectOption("2026-11");

    // AC-07.1: Filter Belum Lunas -> hanya Siti Aisyah & Muhammad Rizky, Total Belum Lunas: 2 Santri
    await page.getByRole("tab", { name: "Belum Lunas" }).click();
    await expect(page.getByTestId("ringkasan-belum-lunas")).toHaveText(
      "Total Belum Lunas: 2 Santri",
    );
    await expect(page.getByRole("cell", { name: "Siti Aisyah" })).toBeVisible();
    await expect(
      page.getByRole("cell", { name: "Muhammad Rizky" }),
    ).toBeVisible();
    await expect(
      page.getByRole("cell", { name: "Ahmad Fauzan" }),
    ).not.toBeVisible();

    // AC-07.2: Tahun Ajaran 2025/2026 semua lunas -> Total Belum Lunas: 0 Santri
    await page
      .getByLabel("Filter Tahun Ajaran")
      .selectOption({ label: "2025/2026" });
    await expect(page.getByTestId("ringkasan-belum-lunas")).toHaveText(
      "Total Belum Lunas: 0 Santri",
    );

    // Kembali ke 2026/2027 & tab Semua untuk AC-06.1 & AC-06.2
    await page
      .getByLabel("Filter Tahun Ajaran")
      .selectOption({ label: "2026/2027" });
    await page.getByRole("tab", { name: "Semua" }).click();

    const sitiRow = page.locator("tr", { hasText: "Siti Aisyah" });
    await sitiRow.getByRole("button", { name: "Tandai Lunas" }).click();
    await expect(sitiRow.getByText("Lunas", { exact: true })).toBeVisible();
    await expect(page.getByTestId("ringkasan-belum-lunas")).toHaveText(
      "Total Belum Lunas: 1 Santri",
    );

    // AC-06.2: Ubah kembali ke Belum Lunas
    await sitiRow.getByRole("button", { name: "Ubah ke Belum Lunas" }).click();
    await expect(
      sitiRow.getByText("Belum Lunas", { exact: true }),
    ).toBeVisible();
    await expect(page.getByTestId("ringkasan-belum-lunas")).toHaveText(
      "Total Belum Lunas: 2 Santri",
    );
  });
});
