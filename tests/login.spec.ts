import { test, expect } from "@playwright/test";

test("warehouse application opens", async ({ page }) => {
  await page.goto("/login");
  await expect(page.locator("body")).toBeVisible();
});