import { expect, test } from "@playwright/test";
import { MENU_ITEMS, SITE_TITLE } from "./site";

test.describe("Smoke", () => {
  test("home page opens with the right title, logo and menu", async ({ page, isMobile }) => {
    const res = await page.goto("/");
    expect(res?.status(), "home page HTTP status").toBe(200);
    await expect(page).toHaveTitle(SITE_TITLE);

    // The logo image has no alt text, so it is found by its file name and must link home.
    await expect(page.locator("a:has(img[src*='Varbica'])").first()).toBeVisible();

    if (isMobile) {
      // On the phone the menu sits behind the "Menu Toggle" button (opened in mobile.spec.ts).
      await expect(page.getByRole("button", { name: /menu/i }).first()).toBeVisible();
    } else {
      for (const item of MENU_ITEMS) {
        // Menu items end with an arrow icon, so the name starts with the item text.
        await expect(page.getByRole("link", { name: new RegExp(`^${item}`) }).first(), `menu item: ${item}`).toBeVisible();
      }
    }
  });
});
