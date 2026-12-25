/**
 * The shared harness for check:behaviour: one browser, the pass/fail tally,
 * and the helpers every section uses. Imported once by check-behaviour.mjs,
 * which runs the sections in ./ in order and reads `failures` at the end.
 */
import puppeteer from "puppeteer-core";

export const ORIGIN = process.argv[2] ?? "http://127.0.0.1:3000";
const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export const ROUTES = [
  "/", "/standard", "/roadmap", "/history", "/autotrader",
  "/work/driftpilot", "/work/riflessi", "/work/tadvantage", "/work/mygarage", "/work/luxury-tax",
];

/** A case study with a hero shot, figures, an ink chapter and a diagram-free first chapter. */
export const STUDY = "/work/riflessi";

/**
 * The screens the layout promises are checked on, one list each, so a check
 * that adds a device adds it everywhere. Phones, upright and on their side.
 */
export const PHONES = [[375, 812], [390, 844], [430, 932], [844, 390], [932, 430]];

/**
 * The common tablet CSS viewports, upright and on their side: iPad mini,
 * iPad, iPad Air, iPad Pro 11 and 12.9, Galaxy Tab S, and Surface Pro.
 */
export const TABLETS = [
  [768, 1024], [1024, 768], [810, 1080], [820, 1180], [1180, 820],
  [834, 1194], [1024, 1366], [1366, 1024], [800, 1280], [912, 1368],
];

/**
 * Windows without the sidebar that are shorter than any tablet: a small laptop's
 * browser at half width, a 7-inch tablet on its side. The hero has no room for its
 * cue there, so the cue is not drawn (scroll-cue.css).
 */
export const SHORT_WINDOWS = [[900, 560], [1000, 700]];

/**
 * Windows with the sidebar, where the cue always shows (owner, 2026-12-25): the
 * shortest ones, an iPad on its side less its browser's bars, and laptops.
 */
export const SIDEBAR_WINDOWS = [[1024, 600], [1024, 640], [1024, 700], [1180, 720], [1280, 720], [1366, 768], [1440, 900]];

/** The landing's DriftPilot card, and the whole-page image its hover pans. */
export const DRIFTPILOT_CARD = '.work-card:has(a[href="/work/driftpilot"])';
export const DRIFTPILOT_PAGE = `${DRIFTPILOT_CARD} img.work-shot__image`;

export const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    "--hide-scrollbars",
    "--disable-gpu",
    // A hover-capable fine pointer on every machine. Headless Chrome on a CI
    // runner has no pointing device and reports (hover: none), so the cards'
    // hover-only pan was never enabled there: the pan check failed, and the
    // reduced-motion "does not pan" check passed for the wrong reason. CDP's
    // setEmulatedMedia ignores hover and pointer on that build — only the
    // prefers-* features took — so this is set in Blink's own settings.
    // (2 = hover, 4 = fine.)
    "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
    // --no-sandbox only in CI: Ubuntu 24.04 runners restrict the user
    // namespaces Chrome's sandbox needs, and the pages are our own build.
    ...(process.env.CI ? ["--no-sandbox"] : []),
  ],
});

export let failures = 0;
export const check = (ok, what) => {
  if (ok) console.log(`PASS | ${what}`);
  else {
    failures += 1;
    console.error(`FAIL | ${what}`);
  }
};

/**
 * Open a page with offsite requests dropped — analytics never resolve offline.
 * Hover and pointer come from the launch flags above; reduced motion is set
 * per page, so a check that needs it says so.
 */
export async function open(path, { width, height, reduced = false, font, saveData = false, theme, script = true }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  // Without script: what the first paint draws, before hydration changes it.
  if (!script) await page.setJavaScriptEnabled(false);
  // A stored theme, as the pre-paint script reads it; unset, the system's.
  if (theme) {
    await page.evaluateOnNewDocument((t) => {
      try {
        localStorage.setItem("theme", t);
      } catch {}
    }, theme);
  }
  // Two reader settings that live in the browser rather than the page: a
  // default font size (rem media queries follow it, px ones do not), and
  // Save-Data (navigator.connection.saveData).
  if (font || saveData) {
    const cdp = await page.createCDPSession();
    if (font) await cdp.send("Page.setFontSizes", { fontSizes: { standard: font } });
    if (saveData) await cdp.send("Emulation.setDataSaverOverride", { dataSaverEnabled: true });
  }
  await page.emulateMediaFeatures([
    { name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" },
  ]);
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const host = new URL(r.url()).host;
    if (host && !ORIGIN.includes(host)) r.abort().catch(() => {});
    else r.continue().catch(() => {});
  });
  await visit(page, path);
  return page;
}

/**
 * Load another route in a page that is already open, keeping its viewport
 * and reader settings. A check that walks every route at one size reuses
 * one page rather than opening a tab per route.
 */
export async function visit(page, path) {
  await page.goto(`${ORIGIN}${path}`, { waitUntil: "load", timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
}

/**
 * Bring the page to rest at once: every entrance animation (the headline's
 * words, the reveals) jumps to its end, so a measurement sees where things
 * settle without waiting a second and more for them to arrive. Loops and
 * scroll-driven animations never end, so they are left alone.
 */
export const settle = (page) =>
  page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
    }
  });

/**
 * The first thing in the hero the scroll cue covers, or null. The cue holds at
 * the foot of the screen, so whatever reaches it is covered; one that is away or
 * not drawn covers nothing, and what a shot's frame clips isn't there to be
 * covered. The cue decides once the page's script runs, so a hit gets a second
 * to clear.
 */
export async function coveredByCue(page) {
  const read = () => {
    const link = document.querySelector(".scroll-cue__link");
    if (!link?.checkVisibility() || link.dataset.away === "true") return null;
    const d = link.getBoundingClientRect();
    const isCovered = (el) => {
      const b = el.getBoundingClientRect();
      const clip = el.closest(".shot-frame")?.getBoundingClientRect();
      const bottom = clip ? Math.min(b.bottom, clip.bottom) : b.bottom;
      return b.width > 0 && bottom > d.top && b.top < d.bottom && b.right > d.left && b.left < d.right;
    };
    const hit = [...document.querySelectorAll("#top :is(h1, p, img, a, dt, dd, li)")].find(
      (el) => !el.closest(".scroll-cue") && getComputedStyle(el).visibility !== "hidden" && isCovered(el),
    );
    return hit ? `${hit.tagName.toLowerCase()} ${hit.textContent.trim().slice(0, 24)}`.trim() : null;
  };
  let hit = await page.evaluate(read);
  for (let tries = 0; hit && tries < 10; tries += 1) {
    await new Promise((r) => setTimeout(r, 100));
    hit = await page.evaluate(read);
  }
  return hit;
}

/**
 * The hero's links a click can't reach because the scroll cue's box is over them.
 * The box is as wide as the page and mostly empty, so nobody sees what it blocks.
 * What the cue itself is drawn on is coveredByCue's business.
 */
export const blockedByCue = (page) =>
  page.evaluate(() => {
    const cue = document.querySelector(".scroll-cue");
    if (!cue?.checkVisibility()) return [];
    const link = cue.querySelector("a");
    return [...document.querySelectorAll("#top a")]
      .filter((el) => !cue.contains(el) && el.checkVisibility())
      .filter((el) => {
        const b = el.getBoundingClientRect();
        const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return top !== null && cue.contains(top) && (link.dataset.away === "true" || !link.contains(top));
      })
      .map((el) => el.textContent.trim().slice(0, 24));
  });

/** Whichever element is scrolling: <main> at desktop, the document below it. */
export const scrollTo = (page, y) =>
  page.evaluate((y) => {
    const main = document.querySelector("main");
    const el = main && main.scrollHeight > main.clientHeight ? main : document.scrollingElement;
    el.scrollTo(0, y);
  }, y);

/** Resolve true once `fn` holds, false if it never does within `timeout`. */
export const becomes = (page, fn, arg, timeout = 4000) =>
  page
    .waitForFunction(fn, { timeout, polling: "raf" }, arg)
    .then(() => true)
    .catch(() => false);
