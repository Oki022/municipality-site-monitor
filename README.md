# municipality-site-monitor

Nightly checks of the Varbitsa municipality website (<https://varbitsa.bg>) with Playwright + TypeScript.
There is no access to the site's code: the tests open the live site from the outside, like a visitor.
**They never send a form and never create any data.**

## What is tested

| File | Check |
|---|---|
| `smoke.spec.ts` | The home page opens (200), the title is "Община Върбица", the logo and the 5 top menu items are visible (on the phone: the menu button). |
| `pages.spec.ts` | Every page in `PAGES` (in `tests/site.ts`) returns 200 and shows its heading / main content. |
| `links.spec.ts` | All internal links on the home page and in the menu: none returns 4xx/5xx. External links, `#`, `mailto:` and `tel:` are skipped. |
| `documents.spec.ts` | PDF links on the documents page (Нормативни актове) return 200 with `content-type: application/pdf`. Checked with HEAD requests, so the files are not downloaded. PDFs on other domains and .doc/.docx files are skipped. |
| `search.spec.ts` | A search for a word opens the results page (skipped if the site ever removes its search box). |
| `contact.spec.ts` | The contact form's 4 fields are visible and marked required, the submit button is there, and clicking it with empty fields gets nothing out: every POST is blocked at the network level. The form (Contact Form 7) checks its fields on the server, so its error message is not checked, because getting it would mean sending the form. |
| `mobile.spec.ts` | Pixel 5: the menu button opens the menu; no page scrolls sideways. A failure names the elements that stick out. |

Two projects: **desktop-chrome** (all tests) and **mobile-pixel5** (smoke, pages, mobile).
`workers: 1`, `retries: 1` and one request at a time, so the site is not loaded.

## Known issues

- **Mobile overflow (Dec 2026):** on phones the cookie banner and the accessibility button stick out on the right, so pages scroll sideways. `no horizontal scrolling` is marked with `test.fail` (expected to fail). When the site is fixed it turns red with "expected to fail, but passed": then delete the `test.fail` line in `tests/mobile.spec.ts`.

To check another page, add a line to `PAGES` in `tests/site.ts`.

## Run locally

```bash
npm ci
npx playwright install chromium
npx playwright test                 # everything
npx playwright test --project=desktop-chrome
npx playwright show-report          # open the HTML report
```

Another address (for example a staging copy): `BASE_URL=https://example.org npx playwright test`.

## CI (Azure DevOps)

`azure-pipelines.yml` runs every day at 12:00 Sofia time (10:00 UTC; 13:00 in summer), and by hand with "Run pipeline".
The site does not answer Microsoft-hosted agents (it blocks Azure data centers), so the run uses a **self-hosted Windows agent** in pool `Default`.
If that computer is off at 12:00, the run waits in the queue until the agent is back online.
The first step checks that the site answers within 30 s, so an outage fails fast instead of timing out every test.

Results appear in the run's Tests tab, and the HTML report is attached as the `playwright-report` artifact.

E-mail on failure: **Project settings → Notifications → New subscription → Build → "A build fails"**.
