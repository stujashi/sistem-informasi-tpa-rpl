import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.afterAll(async () => {
  await prisma.pengguna.updateMany({
    where: { identifier: "081398765432" },
    data: {
      persetujuanDataDisetujui: false,
      tanggalPersetujuan: null,
    },
  });
  await prisma.$disconnect();
});

test.describe("UC-01 Masuk ke Sistem dan Menyetujui Kebijakan Data", () => {
  test("AC-01.1: Pengurus TPA masuk dan diarahkan ke beranda Pengurus", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("tab", { name: "Pengurus TPA" }).click();
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("pengurus01");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("pengurus123");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/pengurus\/santri$/);
    await expect(
      page.getByRole("link", { name: "Data Santri" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Iuran Bulanan" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Pencadangan" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Keluar" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("AC-01.2: Orang Tua yang sudah menyetujui langsung masuk ke dasbor anak", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081234567890");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/orangtua$/);
    await expect(page.getByText(/Ahmad Fauzan/)).toBeVisible();
  });

  test("AC-02.1: Kredensial tidak valid ditolak dengan pesan tepat", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("089999999999");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("alert")).toContainText(
      "Nomor WhatsApp atau kata sandi tidak valid.",
    );
  });

  test("AC-03.2 & AC-03.1: Orang Tua login pertama menolak lalu menyetujui formulir consent", async ({
    page,
  }) => {
    await prisma.pengguna.updateMany({
      where: { identifier: "081398765432" },
      data: { persetujuanDataDisetujui: false, tanggalPersetujuan: null },
    });

    // AC-03.2: Tolak dan Keluar
    await page.goto("/");
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081398765432");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/persetujuan$/);
    await expect(
      page.getByRole("button", { name: "Setujui dan Lanjutkan ke Dasbor" }),
    ).toBeDisabled();

    // Mencoba akses langsung /orangtua sebelum menyetujui tetap ditahan di /persetujuan (AC-N02.1)
    await page.goto("/orangtua");
    await expect(page).toHaveURL(/\/persetujuan$/);

    await page.getByRole("button", { name: "Tolak dan Keluar" }).click();
    await expect(page).toHaveURL(/\/$/);

    // AC-03.1: Login ulang, centang, dan setujui
    await page
      .getByLabel("Nomor WhatsApp Terdaftar / Nama Pengguna")
      .fill("081398765432");
    await page.getByLabel("Kata Sandi / Kode Akses").fill("123456");
    await page.getByRole("button", { name: "Masuk ke Sistem" }).click();

    await expect(page).toHaveURL(/\/persetujuan$/);
    await page
      .getByLabel("Saya menyetujui pemrosesan data pribadi anak saya.")
      .check();
    await page
      .getByRole("button", { name: "Setujui dan Lanjutkan ke Dasbor" })
      .click();

    await expect(page).toHaveURL(/\/orangtua$/);
    await expect(page.getByText(/Siti Aisyah/)).toBeVisible();
  });
});
