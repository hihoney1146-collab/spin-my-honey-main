import { test, expect } from "@playwright/test";

const paths = [
  "/",
  "/random-student-picker",
  "/winner-picker-wheel",
  "/raffle-wheel",
  "/dinner-picker-wheel",
  "/movie-picker-wheel",
] as const;

const NAMES_BOX = "Names on the wheel, one per line";

test.describe("Names box in Manage Entries", () => {
  for (const path of paths) {
    test(`${path} lists the names on the wheel and applies edits`, async ({ page }) => {
      await page.goto(path, { waitUntil: "networkidle" });
      const box = page.getByLabel(NAMES_BOX);
      const names = (await box.inputValue()).split("\n").filter(Boolean);
      await expect(page.getByText(`${names.length} Active`)).toBeVisible();

      await box.fill([...names, "Zed"].join("\n"));
      await box.blur();
      await expect(page.getByText(`${names.length + 1} Active`)).toBeVisible();
    });
  }
});
