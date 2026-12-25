/** Every route: the brand icons, unique ids and visible focus inside ink blocks, the skip link, the /gaps redirect, and the Lighthouse URLs answering 200. */
import { check, open, ORIGIN, ROUTES, visit } from "./harness.mjs";

/** Search results cut a title at about 600px wide, some 60 characters. The longest that is short enough here is 64. */
const MAX_TITLE = 65;

/** Links and buttons whose focus ring reaches past an ancestor that hides its overflow. */
const findCutRings = () => {
  const cut = [];
  for (const el of document.querySelectorAll("a[href], button, [tabindex]:not([tabindex='-1'])")) {
    if (!el.checkVisibility({ visibilityProperty: true }) || el.closest("[aria-hidden='true']")) continue;
    el.focus({ focusVisible: true, preventScroll: true });
    if (document.activeElement !== el) continue;
    const style = getComputedStyle(el);
    const reach = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
    const box = el.getBoundingClientRect();
    for (let up = el.parentElement; up && up !== document.body; up = up.parentElement) {
      if (!/hidden|clip/.test(getComputedStyle(up).overflow)) continue;
      const edge = up.getBoundingClientRect();
      const past = Math.max(edge.left - box.left, edge.top - box.top, box.right - edge.right, box.bottom - edge.bottom) + reach;
      // Half a pixel is rounding.
      if (past > 0.5) {
        cut.push(`${(el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 40)} by ${past.toFixed(1)}px`);
        break;
      }
    }
  }
  return cut;
};

export async function run() {
  // ── the brand icons ─────────────────────────────────────────────────────
  // The tab icon is the <CR> badge in WebP, the home-screen icon the CR mark
  // in PNG (iOS reads no other format). Both must be linked and must serve.
  {
    const page = await open("/", { width: 1440, height: 900 });
    const links = await page.evaluate(() => ({
      icon: document.querySelector('link[rel="icon"]')?.getAttribute("href"),
      apple: document.querySelector('link[rel="apple-touch-icon"]')?.getAttribute("href"),
    }));
    const served = await page.evaluate(async (hrefs) => {
      const out = {};
      for (const [k, href] of Object.entries(hrefs)) {
        if (!href) continue;
        const r = await fetch(href);
        out[k] = `${r.status} ${r.headers.get("content-type")}`;
      }
      return out;
    }, links);
    check(
      /^200 image\/webp/.test(served.icon ?? "") && /^200 image\/png/.test(served.apple ?? ""),
      `brand icons are linked and served (icon ${links.icon}: ${served.icon}; apple ${links.apple}: ${served.apple})`,
    );
    await page.close();
  }
  // ── unique ids, and visible focus inside ink blocks, on every route ─────
  for (const route of ROUTES) {
    const page = await open(route, { width: 1440, height: 900 });
    const dupes = await page.evaluate(() => {
      const seen = new Map();
      for (const el of document.querySelectorAll("[id]")) seen.set(el.id, (seen.get(el.id) ?? 0) + 1);
      return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
    });
    check(dupes.length === 0, `${route} ids are unique${dupes.length ? ` (duplicated: ${dupes.join(", ")})` : ""}`);

    // Every focusable inside a chip: its ring must differ from the chip. A
    // keypress first, so programmatic focus counts as keyboard focus and
    // :focus-visible — the rule that draws the ring — actually applies; a
    // ring that was never drawn cannot be compared.
    await page.keyboard.press("Shift");
    const hidden = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll(
        ".chip a[href], .chip button, .chip [tabindex]:not([tabindex='-1'])",
      )) {
        if (el.closest("[aria-hidden='true']")) continue;
        el.focus({ focusVisible: true });
        if (document.activeElement !== el) continue;
        if (!el.matches(":focus-visible")) {
          out.push(`${(el.textContent ?? "").trim().slice(0, 40)} (focus-visible not applied)`);
          continue;
        }
        const ring = getComputedStyle(el).outlineColor;
        const surface = getComputedStyle(el.closest(".chip")).backgroundColor;
        if (ring === surface) out.push((el.textContent ?? "").trim().slice(0, 40));
      }
      return out;
    });
    check(hidden.length === 0, `${route} focus is visible inside ink blocks${hidden.length ? ` (invisible on: ${hidden.join("; ")})` : ""}`);
    await page.close();
  }
  // ── the skip link, the first thing Tab reaches ──────────────────────────
  // The layout is the same on every route, so one is enough.
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await open(ROUTES[0], { width, height });
    await page.keyboard.press("Tab");
    const r = await page.evaluate(() => {
      const el = document.activeElement;
      const text = document.createRange();
      text.selectNodeContents(el);
      const [box, words] = [el.getBoundingClientRect(), text.getBoundingClientRect()];
      return { href: el.getAttribute("href"), air: Math.round(Math.min(words.left - box.left, words.top - box.top)), isShown: box.width > words.width && box.top >= 0 };
    });
    check(r.href === "#main" && r.isShown && r.air >= 4, `the skip link shows on the first Tab at ${width}px, with air around its text (${r.air}px)`);
    await page.close();
  }
  // ── a focus ring nothing cuts off, on every route ───────────────────────
  // An outline is drawn outside its element, so an ancestor that hides its
  // overflow hides the ring too: the phone breadcrumb's showed as one bar.
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await open(ROUTES[0], { width, height });
    for (const route of ROUTES) {
      await visit(page, route);
      await page.keyboard.press("Shift");
      const cut = await page.evaluate(findCutRings);
      check(cut.length === 0, `${route} focus rings are whole at ${width}px${cut.length ? ` (cut: ${cut.join("; ")})` : ""}`);
    }
    await page.close();
  }
  // ── every link and button inside a landmark, on every route ─────────────
  // Screen reader users move by landmark. The rail's profile sat in a plain
  // <div>, so nothing led to it. The skip link is meant to come before them all.
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await open(ROUTES[0], { width, height });
    for (const route of ROUTES) {
      await visit(page, route);
      const outside = await page.evaluate(() =>
        [...document.querySelectorAll("a[href]:not([href='#main']), button")]
          .filter((el) => el.checkVisibility({ visibilityProperty: true }) && !el.closest("main, nav, aside, body > header, body > footer"))
          .map((el) => (el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 40)),
      );
      check(outside.length === 0, `${route} keeps its controls inside landmarks at ${width}px${outside.length ? ` (outside: ${outside.join("; ")})` : ""}`);
    }
    await page.close();
  }
  // ── what search engines read, from the HTML as served ───────────────────
  {
    const page = await open(ROUTES[0], { width: 1440, height: 900 });
    const readHead = (route) => page.evaluate(async (path) => {
      const html = await fetch(path).then((res) => res.text());
      const head = new DOMParser().parseFromString(html, "text/html");
      return {
        title: head.querySelector("title")?.textContent ?? "",
        canonical: head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        robots: [...head.querySelectorAll('meta[name="robots"]')].map((el) => el.getAttribute("content")),
      };
    }, route);
    for (const route of ROUTES) {
      const { title } = await readHead(route);
      check(title.length > 0 && title.length <= MAX_TITLE, `${route} has a title search results can show whole (${title.length} characters)`);
    }
    // A page that isn't there must not be indexed, nor name another as itself.
    for (const route of ["/a-page-that-does-not-exist", "/work/no-such-study"]) {
      const { canonical, robots } = await readHead(route);
      check(robots.length > 0 && robots.every((tag) => tag.includes("noindex")) && canonical === null, `${route} is not indexed and names no canonical (${robots.join(" + ") || "no robots tag"}; ${canonical ?? "none"})`);
    }
    await page.close();
  }
  // /gaps became /roadmap on 2026-09-28. Old links must keep working, and
  // permanently, so search engines carry the URL over.
  {
    const res = await fetch(`${ORIGIN}/gaps`, { redirect: "manual" });
    const to = res.headers.get("location") ?? "";
    check(
      res.status === 308 && new URL(to, ORIGIN).pathname === "/roadmap",
      `/gaps redirects permanently to /roadmap (${res.status} → ${to || "no location"})`,
    );
  }
  // Lighthouse CI must measure the pages themselves. A URL that redirects
  // times the hop, not the page, and a renamed route leaves the gate timing
  // a redirect without anyone noticing (it happened to /gaps).
  {
    const { readFileSync } = await import("node:fs");
    const paths = ["lighthouserc.json", "lighthouserc.mobile.json"].flatMap((file) =>
      JSON.parse(readFileSync(file, "utf8")).ci.collect.url.map((u) => new URL(u).pathname),
    );
    const moved = [];
    for (const path of paths) {
      const res = await fetch(`${ORIGIN}${path}`, { redirect: "manual" });
      if (res.status !== 200) moved.push(`${path} ${res.status}`);
    }
    check(
      moved.length === 0,
      `every Lighthouse URL answers 200 without a redirect (${paths.length} URLs${moved.length ? `; ${moved.join(", ")}` : ""})`,
    );
  }
}
