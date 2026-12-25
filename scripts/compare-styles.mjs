#!/usr/bin/env node
/**
 * Prove that a styling refactor changed nothing a reader can see: compare two
 * running builds, element by element and pixel by pixel.
 *
 * Run by hand, not in CI: it needs a build of the old version to compare with.
 *
 *   1. Computed styles of every element, <html> and <body> included, and its
 *      ::before, ::after and ::backdrop, paired by DOM order. Layout is in there too: a computed width is the laid-out one.
 *   2. The same for every link and button, hovered and keyboard-focused. The
 *      state is forced over CDP on the element and its ancestors, as a real
 *      pointer would. Pressed is reported but never fails.
 *   3. Screenshots, one screen at a time down the page. From lg the document
 *      doesn't scroll, <main> does, so a full-page capture would show one screen.
 *
 *   4. All three again with the phone menu open, below lg. It is a closed
 *      <dialog> otherwise, which has no layout to compare.
 *
 * A route that doesn't answer as it should stops the run: two identical error
 * pages would otherwise count as a match.
 *
 * Both builds are brought to the same moment first: what ends is finished, and
 * what loops is held one second in. The DOM has to match, so a refactor that
 * also moves markup is reported as that, and stops there for the page.
 *
 * A difference counts only if fresh copies of the page show one again. A build
 * compared with itself still differed on a few pages in a hundred, never the
 * same ones: an observer or the compositor answering late. A real change is
 * there every time. Pages that needed the second look are marked RETRY.
 *
 * usage: node scripts/compare-styles.mjs <before origin> <after origin> [--only=/route] [--quick]
 *        --quick: one theme, phone and desktop, no screenshots
 */
import puppeteer from "puppeteer-core";

const args = process.argv.slice(2);
// An origin, however it was pasted: a trailing slash would double every path's.
const [BEFORE, AFTER] = args.filter((a) => !a.startsWith("--")).map((a) => (URL.canParse(a) ? new URL(a).origin : null));
const ONLY = args.find((a) => a.startsWith("--only="))?.slice(7);
const IS_QUICK = args.includes("--quick");
if (!BEFORE || !AFTER) {
  console.error("usage: node scripts/compare-styles.mjs <before origin> <after origin> [--only=/route] [--quick]");
  process.exit(2);
}
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** The one route that has to answer 404; every other has to load. */
const NOT_FOUND = "/a-page-that-does-not-exist";

const ROUTES = [
  "/", "/standard", "/roadmap", "/history", "/autotrader",
  "/work/driftpilot", "/work/riflessi", "/work/tadvantage", "/work/mygarage", "/work/luxury-tax",
  NOT_FOUND,
].filter((r) => !ONLY || r === ONLY);
if (ROUTES.length === 0) {
  console.error(`--only=${ONLY} is not a route this script knows. Add a new page to ROUTES.`);
  process.exit(2);
}

/** Phone, tablet upright, tablet on its side (short: and tabland:), desktop. */
const VIEWPORTS = [
  { width: 375, height: 812, states: true, hasMenu: true },
  { width: 768, height: 1024, hasMenu: true },
  { width: 1024, height: 768 },
  { width: 1440, height: 900, states: true },
].filter((v) => !IS_QUICK || v.states);

const CASES = VIEWPORTS.flatMap((vp) => [
  { ...vp, theme: "light" },
  ...(IS_QUICK ? [] : [{ ...vp, theme: "dark" }]),
  // Reduced motion removes rules rather than colours, so one theme is enough.
  ...(vp.states && !IS_QUICK ? [{ ...vp, theme: "light", reduced: true, states: false }] : []),
]);

/** A browser each: a tab in the background stops painting, and so stops settling. */
const launch = () =>
  puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: [
      "--hide-scrollbars",
      "--disable-gpu",
      // A hover-capable fine pointer on every machine (scripts/behaviour/harness.mjs).
      "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4",
      ...(process.env.CI ? ["--no-sandbox"] : []),
    ],
  });

/** Helpers the page itself runs, installed before any of its own script. */
function installHelpers() {
  const SKIP = "script, style, link, template, next-route-announcer, nextjs-portal";
  const nodes = () =>
    [document.documentElement, document.body, ...document.body.querySelectorAll("*")].filter((el) => !el.matches(SKIP));
  const PSEUDO = [null, "::before", "::after", "::backdrop"];

  /** One element's styles as [property, value], without what isn't a look. */
  const styles = (el, pseudo) => {
    if (pseudo === "::backdrop" && !el.matches("dialog[open]")) return [];
    const cs = getComputedStyle(el, pseudo);
    if (pseudo && pseudo !== "::backdrop" && (cs.content === "none" || cs.content === "normal")) return [];
    // Chrome lists custom properties too, in no fixed order. A token is an
    // input, not a look: what it paints is in the properties that use it.
    return [...cs].filter((prop) => !prop.startsWith("--")).map((prop) => {
      let value = cs.getPropertyValue(prop).replaceAll(location.origin, "");
      // Tailwind's transition-colors also lists its gradient variables, which
      // nothing here animates.
      if (prop === "transition-property") value = value.split(", ").filter((p) => !p.startsWith("--")).join(", ");
      // A shadow utility also lists Tailwind's four unused ring and inset layers:
      // transparent and zero-sized, so they paint nothing. Only those are dropped.
      if (prop === "box-shadow") {
        const layers = value.split(/,\s*(?![^()]*\))/).filter((layer) => layer !== "rgba(0, 0, 0, 0) 0px 0px 0px 0px");
        value = layers.join(", ") || "none";
      }
      return [prop, value];
    });
  };
  const hash = (text) => {
    let h = 5381;
    for (let i = 0; i < text.length; i += 1) h = ((h * 33) ^ text.charCodeAt(i)) | 0;
    return h;
  };
  const name = (el) => {
    const text = (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 30);
    return `<${el.tagName.toLowerCase()} class="${(el.getAttribute("class") ?? "").slice(0, 50)}"> ${text}`;
  };

  window.__compare = {
    tags: () => nodes().map((el) => el.tagName),
    hashes: (within) =>
      (within ?? nodes()).map((el) => PSEUDO.map((p) => hash(JSON.stringify(styles(el, p)))).join()),
    detail: (i) => {
      const el = nodes()[i];
      return { name: name(el), styles: PSEUDO.map((p) => Object.fromEntries(styles(el, p))) };
    },
    /** Bring every animation to the same moment. Scroll-driven ones follow the scroll. */
    hold: () => {
      for (const a of document.getAnimations()) {
        if (a.timeline !== document.timeline) continue;
        if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish();
        else {
          a.pause();
          a.currentTime = 1000;
        }
      }
      for (const v of document.querySelectorAll("video")) {
        v.pause();
        v.currentTime = 0;
      }
    },
    /** The links and buttons that can be seen: the open menu's, or else the page's. */
    controls: () => {
      const root = document.querySelector("dialog[open]") ?? document.body;
      return nodes().flatMap((el, i) =>
        root.contains(el) && el.matches("a[href], button, summary") && el.checkVisibility() ? [i] : [],
      );
    },
    /** A control and what it sits in, since a .chip or .site-rail around it changes its ring. */
    key: (i) => {
      const el = nodes()[i];
      const around = [];
      for (let up = el.parentElement; up; up = up.parentElement) around.push(up.getAttribute("class"));
      return `${el.outerHTML} in ${around.join(" < ")}`;
    },
    /** Mark a control and its ancestors, for CDP to force a state on. */
    mark: (i) => {
      for (const el of document.querySelectorAll("[data-forced]")) el.removeAttribute("data-forced");
      if (i === null) return;
      for (let el = nodes()[i]; el && el !== document.body; el = el.parentElement) el.setAttribute("data-forced", "");
      nodes()[i].setAttribute("data-forced", "self");
    },
    /** What a control's state can restyle: itself, and the item or card it is in. */
    around: (i) => {
      const all = nodes();
      const root = all[i].closest("article article, figure, li, dl > div") ?? all[i];
      return all.flatMap((el, j) => (root.contains(el) ? [j] : []));
    },
    hashesOf: (indexes) => {
      const all = nodes();
      return window.__compare.hashes(indexes.map((j) => all[j]));
    },
    scroller: () => {
      const menu = document.querySelector("dialog[open]");
      if (menu) return menu;
      const main = document.querySelector("main");
      return main && main.scrollHeight > main.clientHeight + 1 ? main : document.scrollingElement;
    },
  };
}

const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Open a route, load everything on it, and come back to the top at rest. */
async function open(browser, origin, route, { width, height, theme, reduced }) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: reduced ? "reduce" : "no-preference" }]);
  await page.evaluateOnNewDocument((t) => localStorage.setItem("theme", t), theme);
  await page.evaluateOnNewDocument(installHelpers);
  await page.setRequestInterception(true);
  page.on("request", (r) => {
    const url = new URL(r.url());
    const isOffsite = url.protocol.startsWith("http") && url.origin !== origin;
    (isOffsite ? r.abort() : r.continue()).catch(() => {});
  });
  const response = await page.goto(`${origin}${route}`, { waitUntil: "load", timeout: 30000 });
  // 304 is a page this browser already has, unchanged.
  const expected = route === NOT_FOUND ? [404] : [200, 304];
  if (!expected.includes(response?.status())) {
    throw new Error(`${origin}${route} answered ${response?.status()}, not ${expected[0]}: nothing to compare`);
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    const el = window.__compare.scroller();
    for (let y = 0; y < el.scrollHeight; y += innerHeight / 2) {
      el.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 40));
    }
    el.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForNetworkIdle({ idleTime: 250, timeout: 10000 }).catch(() => {});
  await pause(150);
  await page.evaluate(() => window.__compare.hold());
  await frames(page);
  return page;
}

/** Properties that differ between two elements, as lines to print. */
function describe(a, b) {
  const lines = [];
  ["", "::before", "::after", "::backdrop"].forEach((pseudo, p) => {
    for (const prop of new Set([...Object.keys(a.styles[p]), ...Object.keys(b.styles[p])])) {
      const [x, y] = [a.styles[p][prop], b.styles[p][prop]];
      if (x !== y) lines.push(`${pseudo}${pseudo && " "}${prop}: ${x ?? "(none)"} → ${y ?? "(none)"}`);
    }
  });
  return lines;
}

const both = (pages, fn, arg) => Promise.all(pages.map((p) => p.evaluate(fn, arg)));

/** What this look at a page found; printed only if it stands. */
let found = { lines: [], pressed: 0 };
const report = (where, what, lines = []) => {
  found.lines.push(`DIFF | ${where}  ${what}`, ...lines.slice(0, 8).map((line) => `     |   ${line}`));
  if (lines.length > 8) found.lines.push(`     |   … and ${lines.length - 8} more`);
};

/** Report the first few elements whose hashes differ; returns how many do. */
async function diffElements(pages, where, indexes, [a, b], isCounted = true) {
  const bad = indexes.filter((_, k) => a[k] !== b[k]);
  for (const i of isCounted ? bad.slice(0, 5) : []) {
    const [x, y] = await both(pages, (n) => window.__compare.detail(n), i);
    report(where, y.name, describe(x, y));
  }
  if (isCounted && bad.length > 5) found.lines.push(`     | … and ${bad.length - 5} more elements`);
  return bad.length;
}

async function compareStates(pages, where, seen) {
  const cdps = await Promise.all(pages.map((p) => p.createCDPSession()));
  const roots = await Promise.all(
    cdps.map(async (cdp) => {
      await cdp.send("DOM.enable");
      await cdp.send("CSS.enable");
      return (await cdp.send("DOM.getDocument", { depth: 0 })).root.nodeId;
    }),
  );
  /** Force a state on the marked control, and what it implies on its ancestors. */
  const force = (own, inherited) =>
    Promise.all(
      cdps.map(async (cdp, k) => {
        const find = async (selector) =>
          (await cdp.send("DOM.querySelectorAll", { nodeId: roots[k], selector })).nodeIds;
        for (const nodeId of await find('[data-forced=""]')) {
          await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: inherited });
        }
        for (const nodeId of await find('[data-forced="self"]')) {
          await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: own });
        }
      }),
    );

  let count = 0;
  for (const i of await pages[0].evaluate(() => window.__compare.controls())) {
    // The rail is on every page: compare each distinct control once per case.
    const key = await pages[0].evaluate((n) => window.__compare.key(n), i);
    if (seen.has(key)) continue;
    seen.add(key);
    const around = await pages[0].evaluate((n) => window.__compare.around(n), i);
    await both(pages, (n) => window.__compare.mark(n), i);
    for (const [state, own, inherited] of [
      ["hover", ["hover"], ["hover"]],
      ["focus", ["focus", "focus-visible", "focus-within"], ["focus-within"]],
      ["pressed", ["hover", "active"], ["hover", "active"]],
    ]) {
      await force(own, inherited);
      await both(pages, () => window.__compare.hold());
      const hashes = await both(pages, (list) => window.__compare.hashesOf(list), around);
      const n = await diffElements(pages, `${where} ${state}`, around, hashes, state !== "pressed");
      if (state === "pressed") found.pressed += n;
      else count += n;
      await force([], []);
      await both(pages, () => window.__compare.hold());
    }
  }
  await both(pages, () => window.__compare.mark(null));
  return count;
}

/** Pixels that differ between two PNGs, counted in a page so no image library is needed. */
const countPixels = (page, a, b) =>
  page.evaluate(
    async (sources) => {
      const [x, y] = await Promise.all(
        sources.map(async (src) => {
          const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${src}`)).blob());
          const ctx = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d");
          ctx.drawImage(bitmap, 0, 0);
          return ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
        }),
      );
      let n = 0;
      for (let i = 0; i < x.length; i += 4) if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2]) n += 1;
      return n;
    },
    [a, b],
  );

async function comparePixels(pages, canvas, where, height) {
  const total = await pages[0].evaluate(() => window.__compare.scroller().scrollHeight);
  let count = 0;
  for (let y = 0; y < total; y += height) {
    let n = 0;
    // A second look before calling it a difference: an observer may still be
    // answering the scroll.
    for (const wait of [120, 600]) {
      await both(pages, (top) => window.__compare.scroller().scrollTo({ top, behavior: "instant" }), y);
      await pause(wait);
      await both(pages, () => window.__compare.hold());
      await Promise.all(pages.map(frames));
      const [a, b] = await Promise.all(pages.map((p) => p.screenshot({ encoding: "base64" })));
      n = a === b ? 0 : await countPixels(canvas, a, b);
      if (n === 0) break;
    }
    if (n > 0) {
      count += 1;
      report(where, `screenshot at ${y}px: ${n} pixels differ`);
    }
  }
  return count;
}

const browsers = await Promise.all([launch(), launch()]);
const canvas = await browsers[0].newPage();

/** Open the phone's menu in both builds and compare what it shows. */
async function compareMenu(pages, c, where, seen) {
  const isOpen = await both(pages, () => {
    document.querySelector('header button[aria-controls="site-menu"]')?.click();
    return document.querySelector("dialog#site-menu")?.open === true;
  });
  if (isOpen.includes(false)) throw new Error(`${where}: the menu did not open`);
  // Its portrait is lazy: it loads now.
  await Promise.all(pages.map((p) => p.waitForNetworkIdle({ idleTime: 250, timeout: 10000 }).catch(() => {})));
  await both(pages, () => window.__compare.hold());
  await Promise.all(pages.map(frames));
  return compareLook(pages, c, `${where} menu`, seen);
}

/** Everything about the page as it now stands: styles, pixels, then states. */
async function compareLook(pages, c, where, seen) {
  const hashes = await both(pages, () => window.__compare.hashes());
  let count = await diffElements(pages, where, hashes[0].map((_, i) => i), hashes);
  // Before the states: forcing one can leave a few pixels behind.
  if (!IS_QUICK) count += await comparePixels(pages, canvas, where, c.height);
  if (c.states) count += await compareStates(pages, where, seen);
  return count;
}

/** One look at a route in both builds: how many differences, and how many elements. */
async function compareRoute(c, route, where, seen) {
  found = { lines: [], pressed: 0 };
  const pages = await Promise.all([BEFORE, AFTER].map((origin, k) => open(browsers[k], origin, route, c)));
  try {
    const [before, after] = await both(pages, () => window.__compare.tags());
    if (before.join() !== after.join()) {
      const at = before.findIndex((tag, i) => tag !== after[i]);
      report(where, `markup differs: ${before.length} elements → ${after.length}, first at #${at}`);
      return { count: 1, size: before.length };
    }
    let count = await compareLook(pages, c, where, seen);
    if (c.hasMenu) count += await compareMenu(pages, c, where, seen);
    return { count, size: before.length };
  } finally {
    await Promise.all(pages.map((p) => p.close()));
  }
}

let failures = 0;
let pressed = 0;
try {
  for (const c of CASES) {
    const label = `${c.width}x${c.height} ${c.theme}${c.reduced ? " reduced" : ""}`;
    console.log(`── ${label} ──`);
    let seen = new Set();
    for (const route of ROUTES) {
      let isRetry = false;
      let tried = new Set(seen);
      let result = await compareRoute(c, route, `${label} ${route}`, tried);
      if (result.count > 0) {
        isRetry = true;
        tried = new Set(seen);
        result = await compareRoute(c, route, `${label} ${route}`, tried);
      }
      seen = tried;
      failures += result.count;
      pressed += found.pressed;
      for (const line of found.lines) console.error(line);
      if (result.count === 0) console.log(`${isRetry ? "RETRY" : "SAME "} | ${route.padEnd(28)} ${result.size} elements`);
    }
  }
} finally {
  await Promise.all(browsers.map((b) => b.close()));
}

console.log(`\n${pressed} element(s) look different when pressed (reported, never a failure)`);
if (failures > 0) {
  console.error(`FAILED: ${failures} difference(s)`);
  process.exit(1);
}
console.log("THE TWO BUILDS LOOK THE SAME");
// Said outright, not left to Node: in a long run Chrome can start Google's
// updater, which outlives it holding its output pipes, and Node waits on those.
process.exit(0);
