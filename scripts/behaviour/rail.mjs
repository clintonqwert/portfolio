/**
 * The rail fits its window without scrolling from 768px tall.
 *
 * It keeps overflow-y-auto (AGENTS.md: the rail must never hide its own
 * content), so check:overflow accepts a rail that scrolls; this is what
 * notices when it starts to. When it was made to fit (2026-10-31) it had
 * about 3px to spare at 768, so a longer role, availability line or nav
 * label would bring the scrollbar back unseen (review of #32, P1-3). Below
 * 760px tall it may scroll: that is the safety net, not a defect.
 *
 * It also says where you are. On every route the rail marks one page, with
 * the number that page's hero carries, and its rows hold still from page to
 * page: the current link's first letter once grew 2px, and every row under
 * it moved on each click. On a phone the bar's breadcrumb names the current
 * page in place of the page's own, and its Menu opens the same list as a
 * modal sheet that closes on Esc or on a page.
 */
import { ROUTES, becomes, check, open } from "./harness.mjs";

export async function run() {
  for (const [width, height] of [[1366, 768], [1440, 790], [1512, 860], [1440, 900], [1920, 1080]]) {
    const page = await open("/", { width, height });
    const over = await page.evaluate(() => {
      const rail = document.querySelector(".site-rail");
      return rail ? rail.scrollHeight - rail.clientHeight : null;
    });
    check(
      over !== null && over <= 0,
      `rail ${width}x${height} fits without scrolling (${over === null ? "no rail" : over > 0 ? `${over}px over` : "fits"})`,
    );
    await page.close();
  }

  // ── the portrait is a square in every window ────────────────────────────
  // So the whole face shows: full width on a tall screen, a 64px avatar on a
  // short one, never a landscape crop (owner, 2026-12-05).
  for (const [width, height] of [[1024, 768], [1366, 768], [1440, 900], [1920, 1080]]) {
    const page = await open("/", { width, height });
    const box = await page.evaluate(() => {
      const r = document.querySelector(".site-rail .profile-card__portrait")?.getBoundingClientRect();
      return r ? [Math.round(r.width), Math.round(r.height)] : null;
    });
    check(box !== null && box[0] === box[1], `${width}x${height}: the rail's portrait is square (${box?.join("x")})`);
    await page.close();
  }

  // ── where you are, on a desktop ──────────────────────────────────────────
  const heights = new Set();
  for (const path of ROUTES) {
    const page = await open(path, { width: 1440, height: 900 });
    const r = await page.evaluate(() => {
      const marked = [...document.querySelectorAll('.site-rail [aria-current="page"]')];
      return {
        count: marked.length,
        rail: marked[0]?.querySelector("[data-index]")?.textContent.trim() ?? null,
        pill: marked[0]?.classList.contains("chip") ?? false,
        hero: document.querySelector("#top .chip")?.textContent.trim() ?? null,
        rows: document.querySelector('.site-rail nav[aria-label="Sections"] > ul')?.getBoundingClientRect().height,
      };
    });
    heights.add(r.rows);
    // The overview's hero has no number chip; every other page's does.
    const numbered = path === "/" ? r.rail !== null : r.rail !== null && r.rail === r.hero;
    check(
      r.count === 1 && r.pill && numbered,
      `${path}: the rail marks ${r.count} page(s)${r.pill ? " as an ink pill" : ", not as a pill"}, numbered ${r.rail}${path === "/" ? "" : ` (hero ${r.hero})`}`,
    );
    await page.close();
  }
  check(heights.size === 1, `the rail's rows hold still from page to page (${[...heights].join(", ")}px)`);

  // ── where you are, on a phone ────────────────────────────────────────────
  // The bar's second line is the breadcrumb, ending on the page the rail
  // marks; the page's own breadcrumb is hidden below lg, since the bar says
  // it. At 1440 it is the other way round: the page's trail shows. Before the
  // page comes the heading the rail nests it under, or nothing (review of
  // #66): the bar works its parent out apart from the rail's own grouping.
  for (const path of ROUTES) {
    const r = {};
    for (const [width, height] of [[375, 800], [1440, 900]]) {
      const page = await open(path, { width, height });
      r[width] = await page.evaluate(() => {
        const marked = document.querySelector('.site-rail [aria-current="page"]');
        const index = marked?.querySelector("[data-index]")?.textContent ?? "";
        const pageCrumbs = document.querySelector('#top nav[aria-label="Breadcrumb"]');
        const barCrumbs = document.querySelector("header [data-bar-crumbs]");
        // A nested page's list sits in its heading's row, after the heading.
        const heading = marked?.closest("ul")?.closest("li")?.firstElementChild;
        const number = heading?.querySelector("[data-index]")?.textContent ?? "";
        return {
          railParent: heading ? heading.textContent.replace(number, "").trim() : null,
          barParents: [...(barCrumbs?.querySelectorAll("li > :first-child:not([aria-current])") ?? [])].map((e) => e.textContent.trim()),
          page: marked ? marked.textContent.replace(index, "").trim() : null,
          bar: barCrumbs?.querySelector('[aria-current="page"]')?.textContent.trim() ?? null,
          barShown: barCrumbs !== null && barCrumbs.getBoundingClientRect().height > 0,
          pageShown: pageCrumbs !== null && getComputedStyle(pageCrumbs).display !== "none",
        };
      });
      await page.close();
    }
    const phone = r[375];
    // The overview has no page breadcrumb at all; every other page has one.
    const desk = path === "/" ? true : r[1440].pageShown;
    check(
      phone.barShown && phone.bar !== null && phone.bar === phone.page && !phone.pageShown && desk,
      `${path}: the bar's breadcrumb ends on ${phone.bar} (rail ${phone.page}); the page's own shows only on a desktop (375 ${phone.pageShown}, 1440 ${r[1440].pageShown})`,
    );
    const parents = phone.barParents.join(" / ");
    check(
      parents === (phone.railParent ?? ""),
      `${path}: the bar puts the page under ${parents || "no heading"}, as the rail does (${phone.railParent ?? "no heading"})`,
    );
  }

  // ── the phone's menu ─────────────────────────────────────────────────────
  // Menu opens the rail's list as a modal sheet that marks the page you are
  // on, Esc closes it, and choosing a page goes there and closes it too.
  {
    const page = await open("/history", { width: 375, height: 800 });
    const state = () =>
      page.evaluate(() => {
        const sheet = document.querySelector("dialog#site-menu");
        // The list's mark, not the breadcrumb's: the sheet's bar has one too.
        const marked = [...(sheet?.querySelectorAll('nav[aria-label="Sections"] [aria-current="page"]') ?? [])];
        return {
          open: sheet?.open ?? null,
          modal: sheet?.matches(":modal") ?? false,
          marked: marked.length,
          pill: marked[0]?.classList.contains("chip") ?? false,
          expanded: document.querySelector('header button[aria-controls="site-menu"]')?.getAttribute("aria-expanded"),
          locked: getComputedStyle(document.documentElement).overflow === "hidden",
        };
      });

    await page.click('header button[aria-controls="site-menu"]');
    let s = await state();
    check(
      s.open && s.modal && s.marked === 1 && s.pill && s.expanded === "true" && s.locked,
      `Menu opens a modal sheet with the page as a pill (open ${s.open}, modal ${s.modal}, marked ${s.marked}, expanded ${s.expanded}, page locked ${s.locked})`,
    );

    // The whole menu on one screen of a 375x800 phone, links and all.
    const fits = await page.evaluate(() => {
      const sheet = document.querySelector("dialog#site-menu");
      return sheet ? sheet.scrollHeight - sheet.clientHeight : null;
    });
    check(fits !== null && fits <= 0, `the menu fits one 375x800 screen (${fits}px over)`);

    await page.keyboard.press("Escape");
    // aria-expanded follows the dialog's close event through a React render,
    // so it is waited for too, not read on the same tick.
    await becomes(
      page,
      () =>
        !document.querySelector("dialog#site-menu")?.open &&
        document.querySelector('header button[aria-controls="site-menu"]')?.getAttribute("aria-expanded") === "false",
    );
    s = await state();
    check(!s.open && s.expanded === "false" && !s.locked, `Esc closes the sheet and frees the page (open ${s.open}, expanded ${s.expanded})`);

    await page.click('header button[aria-controls="site-menu"]');
    await page.click('dialog#site-menu a[href="/roadmap"]');
    const went = await becomes(page, () => location.pathname === "/roadmap" && !document.querySelector("dialog#site-menu")?.open);
    check(went, `choosing Roadmap in the sheet goes there and closes it (${new URL(page.url()).pathname})`);
    await page.close();
  }
}
