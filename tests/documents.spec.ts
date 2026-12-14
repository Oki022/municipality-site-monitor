import { expect, test } from "@playwright/test";
import { DOCUMENTS_PATH, collectHrefs, isSiteUrl, normalizeLink, probe } from "./site";

test.describe("Documents", () => {
  test("PDF links on the documents page return 200 with a PDF content-type", async ({ page, request }) => {
    test.setTimeout(10 * 60_000);
    await page.goto(DOCUMENTS_PATH);

    // Only PDFs on this site; .doc/.docx and files on other domains (varbitsa.org, ...) are skipped.
    const pdfs = [
      ...new Set(
        (await collectHrefs(page))
          .map(normalizeLink)
          .filter((u) => u && isSiteUrl(u) && /\.pdf$/i.test(new URL(u).pathname)),
      ),
    ];
    expect(pdfs.length, "the page should have PDF links on this site").toBeGreaterThan(0);

    const problems: string[] = [];
    for (const url of pdfs) {
      // HEAD: status and content-type without downloading the file.
      const { status, contentType } = await probe(request, url);
      if (status !== 200) problems.push(`${status}  ${decodeURI(url)}`);
      else if (!contentType.toLowerCase().includes("application/pdf")) problems.push(`content-type "${contentType}"  ${decodeURI(url)}`);
    }

    test.info().annotations.push({ type: "PDFs checked", description: String(pdfs.length) });
    expect(problems, `PDF problems (${problems.length}):\n${problems.join("\n")}`).toEqual([]);
  });
});
