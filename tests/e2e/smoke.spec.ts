import { expect, test } from "@playwright/test";

test("halaman masuk tampil utuh tanpa pemotongan horizontal (NFR-03)", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Halaman Masuk Sistem" }),
  ).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});
