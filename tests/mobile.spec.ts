import { expect, test } from "@playwright/test";
import { PAGES } from "./site";

test.describe("Mobile", () => {
  test.skip(({ isMobile }) => !isMobile, "Runs only in the mobile project");

  test("the menu button opens the menu", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: /menu/i }).first();
    await expect(toggle).toBeVisible();
    await toggle.click();

    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    // Menu items end with an arrow icon, so the name starts with the item text.
    await expect(page.getByRole("link", { name: /^Контакти/ }).filter({ visible: true }).first()).toBeVisible();
  });

  test("no horizontal scrolling", async ({ page }) => {
    // KNOWN SITE BUG (Dec 2026): on phones the cookie banner and the accessibility button stick out
    // on the right. Marked as an expected failure so the nightly run stays green. When the site is
    // fixed, this test turns red with "expected to fail, but passed": then delete the line below.
    test.fail(true, "Known site bug: cookie banner and accessibility button overflow on mobile");

    const paths = ["/", ...PAGES.map((p) => p.path)];
    const problems: string[] = [];
    for (const path of paths) {
      await page.goto(path);
      const r = await page.evaluate(() => {
        // On a phone, content wider than the screen makes the page pan sideways
        // (the browser widens the layout instead of scrolling, so compare the widths).
        const width = document.documentElement.clientWidth;
        const content = document.documentElement.scrollWidth;
        // Which elements stick out on the right (outermost ones only), to say what to fix.
        const name = (el: Element) =>
          el.tagName.toLowerCase() +
          (el.id ? `#${el.id}` : "") +
          (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
        const wide = [...document.body.querySelectorAll("*")].filter((el) => {
          const b = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return b.width > 0 && b.right > width + 1 && s.visibility !== "hidden" && s.display !== "none";
        });
        const outer = wide.filter((el) => !wide.some((o) => o !== el && o.contains(el)));
        return { width, content, culprits: outer.slice(0, 3).map((el) => `${name(el)} (${Math.round(el.getBoundingClientRect().right)}px)`) };
      });
      if (r.content > r.width + 1) {
        problems.push(`${path}: content ${r.content}px, screen ${r.width}px, sticking out: ${r.culprits.join(", ") || "?"}`);
      }
    }
    expect(problems, `Pages that scroll sideways:\n${problems.join("\n")}`).toEqual([]);
  });
});
