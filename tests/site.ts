import type { APIRequestContext, Page } from "@playwright/test";

/** Hosts that count as "this site". Everything else is an external link and is not checked. */
export const SITE_HOSTS = [
  "varbitsa.bg",
  "www.varbitsa.bg",
  // BASE_URL (for example a staging copy) also counts as this site.
  new URL(process.env.BASE_URL ?? "https://varbitsa.bg").hostname,
];

export const SITE_TITLE = /Община Върбица/;

/** Top-level menu items (desktop). */
export const MENU_ITEMS = ["Администрация", "Общински съвет", "Административно обслужване", "Актуално", "Контакти"];

/**
 * Important pages. Add a line to check a new page.
 * heading: text of the page's main heading (the site has no h1, so any heading level).
 * When heading is left out, only the main content area is checked.
 */
export const PAGES: { name: string; path: string; heading?: RegExp }[] = [
  { name: "Новини", path: "/novini/", heading: /Новини/ },
  { name: "Обявления", path: "/objavlenija/", heading: /Обявления/ },
  { name: "Обяви и съобщения", path: "/обявления/" },
  { name: "Контактна форма", path: "/kontaktna-forma/", heading: /Контактна форма/ },
  { name: "Нормативни актове", path: "/normativni-aktove-na-obshtinski-savet/", heading: /Нормативни актове/ },
  { name: "Публични регистри", path: "/publichni-registri/" },
  { name: "Актуално", path: "/informacija-i-uslugi/" },
];

/** The page that lists the documents (there is no single "Документи" page). */
export const DOCUMENTS_PATH = "/normativni-aktove-na-obshtinski-savet/";

/** The site's main content area (WordPress + Elementor). */
export function mainContent(page: Page) {
  return page.locator("main, #content, [data-elementor-type='wp-page'], [data-elementor-type='archive']").first();
}

export function isSiteUrl(href: string): boolean {
  try {
    const u = new URL(href);
    return (u.protocol === "http:" || u.protocol === "https:") && SITE_HOSTS.includes(u.hostname);
  } catch {
    return false;
  }
}

/** Absolute, without the #fragment. Empty for links that go nowhere (#, mailto:, tel:, javascript:). */
export function normalizeLink(href: string): string {
  if (!href || href.startsWith("#") || /^(mailto|tel|javascript):/i.test(href)) return "";
  try {
    const u = new URL(href);
    u.hash = "";
    return u.toString();
  } catch {
    return "";
  }
}

/** All href values on the page (menu copies included), already absolute. */
export async function collectHrefs(page: Page): Promise<string[]> {
  return page.locator("a[href]").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
}

export function isFileLink(url: string): boolean {
  return /\.(pdf|docx?|xlsx?|zip|rar|jpe?g|png)$/i.test(new URL(url).pathname);
}

/**
 * Status (and content-type) of a URL without downloading it: HEAD first; only if the server
 * refuses HEAD does it fall back to GET.
 */
export async function probe(request: APIRequestContext, url: string): Promise<{ status: number; contentType: string }> {
  let res = await request.head(url, { failOnStatusCode: false, maxRedirects: 10, timeout: 30_000 });
  if (res.status() === 405 || res.status() === 501) {
    res = await request.get(url, { failOnStatusCode: false, maxRedirects: 10, timeout: 60_000 });
  }
  return { status: res.status(), contentType: res.headers()["content-type"] ?? "" };
}
