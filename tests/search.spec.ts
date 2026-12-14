import { expect, test } from "@playwright/test";

const TERM = "данъци";

test.describe("Search", () => {
  test("a search opens the results page", async ({ page }) => {
    await page.goto("/");
    const box = page.getByRole("searchbox").or(page.locator("input[name='s']")).first();

    // Skipped (not failed) if the site ever removes its search box.
    test.skip((await box.count()) === 0 || !(await box.isVisible()), "No visible search box on the site");

    await box.fill(TERM);
    await box.press("Enter");
    await expect(page).toHaveURL(/[?&]s=/);
    await expect(page.getByRole("heading").first()).toBeVisible();
  });
});
