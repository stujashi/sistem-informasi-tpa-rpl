import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.afterAll(async () => {
  await prisma.$disconnect();
});

test.describe("UC-06 Memantau Presensi, Hafalan, dan Tagihan Iuran Anak", () => {
  test("AC-12.1 & AC-N02.1: Orang Tua hanya melihat data anaknya dan ditolak saat membuka ID santri lain", async ({
    page,
  }) => {
    const siti = await prisma.santri.findFirst({
      where: { namaLengkap: "Siti Aisyah" },
    });
    expect(siti).not.toBeNull();
    if (!siti) return;

    // Login sebagai Orang Tua Ahmad Fauzan (081234567890)
    await page.goto("/");
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081234567890");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/orangtua$/);
    await expect(page.getByText(/Santri: Ahmad Fauzan/)).toBeVisible();
    await expect(page.getByTestId("kartu-status-iuran")).toContainText("Lunas");
    await expect(page.getByTestId("tabel-presensi-orangtua")).toBeVisible();
    await expect(page.getByTestId("tabel-hafalan-orangtua")).toContainText(
      "An-Naba",
    );
    await expect(page.getByText("Siti Aisyah")).not.toBeVisible();

    // Coba buka ID santri milik Orang Tua lain -> ditolak
    await page.goto(`/orangtua?santriId=${siti.id}`);
    await expect(page.getByRole("alert")).toContainText("Akses Ditolak");
    await expect(page.getByText("Iqra Jilid 3")).not.toBeVisible();

    // Responsivitas tanpa pemotongan horizontal (NFR-03)
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });

  test("UC-06 Skenario Tidak Normal 1: santri baru Zaid menampilkan pesan kosong presensi & hafalan", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081900000001");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/orangtua$/);
    await expect(page.getByText(/Santri: Zaid/)).toBeVisible();
    await expect(page.getByTestId("presensi-kosong")).toHaveText(
      "Belum ada catatan presensi",
    );
    await expect(page.getByTestId("hafalan-kosong")).toHaveText(
      "Belum ada catatan hafalan",
    );
  });
});
