import { expect, test } from "@playwright/test";
import { PAGES, mainContent } from "./site";

test.describe("Important pages", () => {
  for (const p of PAGES) {
    test(`${p.name} (${p.path}) returns 200 and shows its content`, async ({ page }) => {
      const res = await page.goto(p.path);
      expect(res?.status(), `${p.path} HTTP status`).toBe(200);
      if (p.heading) {
        await expect(page.getByRole("heading", { name: p.heading }).first()).toBeVisible();
      }
      await expect(mainContent(page)).toBeVisible();
    });
  }
});
