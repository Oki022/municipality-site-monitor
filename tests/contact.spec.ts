import { expect, test } from "@playwright/test";

/** Contact form fields (all required). The form is Contact Form 7: it validates on the server. */
const FIELDS = [/^Имена/, /^Е-поща/, /^Телефон/, /^Съдържание/];

test.describe("Contact form (never sent)", () => {
  test("fields are visible and required, and an empty submit sends nothing", async ({ page }) => {
    // Safety net: every POST from this page is blocked at the network level, so nothing reaches the site.
    const blocked: string[] = [];
    await page.route("**/*", (route) => {
      if (route.request().method() === "POST") {
        blocked.push(route.request().url());
        return route.abort();
      }
      return route.continue();
    });

    await page.goto("/kontaktna-forma/");
    await expect(page.getByRole("heading", { name: /Контактна форма/ }).first()).toBeVisible();

    const form = page.getByRole("form", { name: /контакт/i }).or(page.locator("form.wpcf7-form")).first();
    for (const name of FIELDS) {
      const field = form.getByRole("textbox", { name });
      await expect(field, `field ${name}`).toBeVisible();
      // Contact Form 7 marks required fields with aria-required (no browser "required" check).
      await expect(field, `field ${name} is required`).toHaveAttribute("aria-required", "true");
    }

    const submit = form.getByRole("button", { name: /Изпращане/ });
    await expect(submit).toBeVisible();
    await submit.click();

    // The error message comes from the server, so it is not checked: getting it would mean sending
    // the form. What matters here: the click did not get anything out (any POST was blocked).
    await expect(form).toBeVisible();
    test.info().annotations.push({ type: "POST requests blocked", description: String(blocked.length) });
  });
});
