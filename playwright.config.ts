import { defineConfig, devices } from "@playwright/test";

/**
 * Black-box checks of the live site. No access to its code: everything is tested
 * from the outside, like a visitor. Gentle on the server: one worker, one retry.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  retries: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  reporter: [
    ["list"],
    ["html", { open: "never" }],
    // Azure DevOps shows the JUnit results in the Tests tab.
    ["junit", { outputFile: "test-results/junit.xml" }],
  ],
  use: {
    baseURL: process.env.BASE_URL ?? "https://varbitsa.bg",
    locale: "bg-BG",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
  },
  projects: [
    {
      name: "desktop-chrome",
      use: { ...devices["Desktop Chrome"] },
      testIgnore: /mobile\.spec\.ts/,
    },
    {
      // Request-only checks (links, PDFs) run once, on desktop, so the server is not hit twice.
      name: "mobile-pixel5",
      use: { ...devices["Pixel 5"] },
      testMatch: /(smoke|pages|mobile)\.spec\.ts/,
    },
  ],
});
