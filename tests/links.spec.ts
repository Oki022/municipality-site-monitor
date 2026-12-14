import { expect, test } from "@playwright/test";
import { collectHrefs, isSiteUrl, normalizeLink, probe } from "./site";

test.describe("Broken links", () => {
  test("internal links on the home page and in the menu do not return 4xx/5xx", async ({ page, request }) => {
    test.setTimeout(10 * 60_000);
    await page.goto("/");

    // Home page body + both menu copies (desktop and off-canvas), deduplicated.
    const links = [...new Set((await collectHrefs(page)).map(normalizeLink).filter((u) => u && isSiteUrl(u)))];
    expect(links.length, "number of internal links found").toBeGreaterThan(5);

    const broken: string[] = [];
    for (const url of links) {
      // One request at a time (workers: 1, sequential loop): gentle on the server.
      const { status } = await probe(request, url);
      if (status >= 400) broken.push(`${status}  ${decodeURI(url)}`);
    }

    test.info().annotations.push({ type: "links checked", description: String(links.length) });
    expect(broken, `Broken links (${broken.length}):\n${broken.join("\n")}`).toEqual([]);
  });
});
