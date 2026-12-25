/** A secondary page's chrome: the scroll cue and chapter bar at desktop, the cue on tablets and beside the sidebar and not on phones or short windows, a tablet hero that fits, the phone bar's height, the tall capture's window, and reduced motion stopping every loop and reveal. */
import { becomes, blockedByCue, check, coveredByCue, open, PHONES, ROUTES, scrollTo, settle, SHORT_WINDOWS, SIDEBAR_WINDOWS, STUDY, TABLETS, visit } from "./harness.mjs";

export async function run() {
  // ── the scroll cue and chapter bar, desktop ─────────────────────────────
  {
    const page = await open(STUDY, { width: 1440, height: 900 });
    const cueAway = () => document.querySelector(".scroll-cue__link")?.dataset.away === "true";
    const cueHome = () => document.querySelector(".scroll-cue__link")?.dataset.away === "false";

    check(await becomes(page, cueHome), "cue is shown on arrival");
    await scrollTo(page, 250);
    check(await becomes(page, cueAway), "cue hides once scrolling starts");
    await scrollTo(page, 0);
    check(await becomes(page, cueHome), "cue returns at the top");

    // The cue links to the first chapter, so its own href names the target.
    const first = await page.evaluate(() =>
      document.querySelector(".scroll-cue__link")?.getAttribute("href")?.slice(1),
    );
    await page.focus(".scroll-cue__link");
    await page.keyboard.press("Enter");
    // Lands under the 44px bar: the section's scroll margin is 56px.
    const landed = await becomes(
      page,
      (id) => {
        const el = document.getElementById(id);
        if (!el || location.hash !== `#${id}`) return false;
        const top = el.getBoundingClientRect().top;
        return top >= 40 && top <= 72;
      },
      first,
    );
    check(landed, `Enter on the cue lands #${first} under the chapter bar`);

    const bar = await becomes(page, () => {
      const b = document.querySelector(".chapter-bar__panel");
      return b?.dataset.visible === "true" && (b.textContent ?? "").includes("/");
    });
    check(bar, "chapter bar is shown past the hero, naming the chapter");

    await scrollTo(page, 0);
    check(
      await becomes(page, () => document.querySelector(".chapter-bar__panel")?.dataset.visible === "false"),
      "chapter bar leaves again in the hero",
    );
    await page.close();
  }
  // ── the scroll cue: not on a phone or a short window, on every tablet ──
  // A phone scrolls without being told, so the cue is gone there, upright
  // and on its side (owner, 2026-12-05), and so is it in a window of a
  // tablet's width that is shorter than any tablet, where the hero has no
  // room to hold it. A tablet keeps it: shown on arrival, on screen, and
  // gone once scrolling starts. Beside the sidebar it always shows.
  const shown = () => {
    const dock = document.querySelector(".scroll-cue");
    if (!dock || getComputedStyle(dock).display === "none") return false;
    if (dock.querySelector("a").dataset.away === "true") return false;
    const r = dock.getBoundingClientRect();
    return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight;
  };
  const hidden = () => {
    const dock = document.querySelector(".scroll-cue");
    return dock !== null && getComputedStyle(dock).display === "none";
  };
  for (const [kind, sizes] of [["phone", PHONES], ["short window", SHORT_WINDOWS]]) {
    for (const [width, height] of sizes) {
      const page = await open(STUDY, { width, height });
      for (const path of [STUDY, "/"]) {
        if (path !== STUDY) await visit(page, path);
        check(await page.evaluate(hidden), `${path} at ${width}x${height} (${kind}): no scroll cue`);
      }
      await page.close();
    }
  }
  for (const [width, height] of TABLETS) {
    const page = await open(STUDY, { width, height });
    for (const path of [STUDY, "/"]) {
      if (path !== STUDY) await visit(page, path);
      const arrived = await becomes(page, shown);
      await scrollTo(page, 250);
      const away = await becomes(
        page,
        () => document.querySelector(".scroll-cue__link")?.dataset.away === "true",
      );
      check(arrived && away, `${path} at ${width}x${height} (tablet): cue on arrival ${arrived}, gone on scroll ${away}`);
    }
    await page.close();
  }

  // Beside the sidebar it shows on every page, however short the window.
  for (const [width, height] of SIDEBAR_WINDOWS) {
    const page = await open(ROUTES[0], { width, height });
    const missing = [];
    const blocked = [];
    for (const path of ROUTES) {
      if (path !== ROUTES[0]) await visit(page, path);
      if (!(await becomes(page, shown, undefined, 1500))) missing.push(path);
      await settle(page);
      for (const name of await blockedByCue(page)) blocked.push(`${path} ${name}`);
    }
    await page.close();
    check(blocked.length === 0, `${width}x${height}: the cue's box blocks no link in a hero${blocked.length ? ` — ${blocked.join(", ")}` : ""}`);
    check(missing.length === 0, `${width}x${height}: the cue shows beside the sidebar on every page${missing.length ? ` — not on ${missing.join(", ")}` : ""}`);
  }

  // ── a tablet's hero fits above the cue, on every page ───────────────────
  // The cue holds at the foot of the screen, so whatever reaches it is
  // covered. On a tablet a hero fits its screen instead: a shot takes the
  // height left, and the overview tightens on a short window. An element
  // the cue overlaps is a failure; one clipped inside its frame is not.
  // A hero shot's frame is never taller than its picture: on a tall tablet
  // upright it once grew past it, and showed empty frame under the shot.
  // Beside the sidebar the cue shows even in a window too short to hold it, under
  // 700px tall (owner, 2026-12-25), so only the shots are held there. Two case
  // studies run past a laptop's window, and their cue holds over the text.
  for (const [width, height] of [...TABLETS, ...SHORT_WINDOWS, ...SIDEBAR_WINDOWS.filter(([w]) => w < 1280)]) {
    const hasRoom = width < 1024 || height >= 700;
    const hits = [];
    const gaps = [];
    const page = await open(ROUTES[0], { width, height });
    for (const path of ROUTES) {
      if (path !== ROUTES[0]) await visit(page, path);
      await settle(page);
      const hit = hasRoom ? await coveredByCue(page) : null;
      const band = await page.evaluate(() => {
        const frame = document.querySelector("#top .page-hero__media .shot-frame");
        const img = frame?.querySelector("img");
        // Inside the frame's hairline: clientHeight leaves the border out.
        return frame && img ? Math.round(frame.clientHeight - img.getBoundingClientRect().height) : 0;
      });
      if (hit) hits.push(`${path} (${hit})`);
      if (band > 1) gaps.push(`${path} (${band}px)`);
    }
    await page.close();
    if (hasRoom) check(hits.length === 0, `${width}x${height}: the cue covers nothing in any hero${hits.length ? ` — ${hits.join(", ")}` : ""}`);
    check(gaps.length === 0, `${width}x${height}: every hero shot fills its frame${gaps.length ? ` — empty frame on ${gaps.join(", ")}` : ""}`);
  }

  // ── a phone's and a tablet's first line, the same on every page ─────────
  // 40px under the bar: the overview's portrait and every page's kicker. On
  // the phone, the bar is the height every offset reads (--bar-height) on
  // every page, the 404 included, which has no breadcrumb to fill it.
  for (const [width, height] of [[390, 844], [820, 1180]]) {
    const tops = [];
    const bars = [];
    const page = await open(ROUTES[0], { width, height });
    for (const path of [...ROUTES, "/no-such-page"]) {
      if (path !== ROUTES[0]) await visit(page, path);
      await settle(page);
      const m = await page.evaluate(() => {
        const header = document.querySelector("header:not(.site-rail)").getBoundingClientRect();
        const want = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-height"));
        // The overview's portrait, or a page's kicker line (the chip's own
        // line, which the chip is centred in).
        const first =
          document.querySelector('#top section[aria-label="Profile"] img') ??
          document.querySelector("#top .chip")?.parentElement;
        return {
          top: first ? Math.round(first.getBoundingClientRect().top - header.bottom) : null,
          bar: Math.round(header.height) === Math.round(want) ? null : `${Math.round(header.height)}px, not ${want}px`,
        };
      });
      if (path !== "/no-such-page") tops.push(m.top);
      if (m.bar) bars.push(`${path} (${m.bar})`);
    }
    await page.close();
    check(
      tops.every((t) => t !== null && t === tops[0]),
      `at ${width}x${height} every page's first line starts the same distance under the bar (${tops.join(", ")}px)`,
    );
    if (width < 1024) {
      check(bars.length === 0, `at ${width}x${height} the bar is --bar-height on every page and the 404${bars.length ? ` — ${bars.join(", ")}` : ""}`);
    }
  }

  // ── a case study's tall capture on a phone ─────────────────────────────
  // It shows through a 16:10 window and pans with a Pause button, like a
  // work card. The window is there in the first paint, before any script,
  // so nothing under it moves when the page hydrates. With reduced motion or
  // Save-Data there is no pan, so it shows whole.
  for (const { label, reduced = false, saveData = false, script = true } of [
    { label: "" },
    { label: ", before scripts", script: false },
    { label: ", reduced motion", reduced: true },
    { label: ", saving data", saveData: true },
  ]) {
    const page = await open("/autotrader", { width: 390, height: 844, reduced, saveData, script });
    const found = await page.evaluate(() => {
      const f = document.querySelector(".shot__window");
      if (f) window.scrollTo(0, window.scrollY + f.getBoundingClientRect().top - 150);
      return f !== null;
    });
    if (!found) {
      check(false, `/autotrader at 390px${label}: the tall capture (.shot__window) is missing`);
      await page.close();
      continue;
    }
    const windowed = !reduced && !saveData;
    // The pan's button arrives with the script, and only where it can pan.
    const pause = script && windowed
      ? await becomes(page, () => document.querySelector('button[aria-label="Pause the scroll"]') !== null)
      : await page.evaluate(() => document.querySelector('button[aria-label$="the scroll"]') !== null);
    if (saveData) await becomes(page, () => document.querySelector('[data-pan="off"]') !== null);
    const ratio = await page.evaluate(() => {
      const frame = document.querySelector(".shot__window").getBoundingClientRect();
      return Math.round((frame.width / frame.height) * 100) / 100;
    });
    const wantPause = script && windowed;
    check(
      (windowed ? ratio === 1.6 : ratio < 1) && pause === wantPause,
      windowed
        ? `/autotrader at 390px${label}: the tall capture is a 16:10 window${wantPause ? " with Pause" : ""} (width/height ${ratio}, Pause ${pause})`
        : `/autotrader at 390px${label}: the tall capture shows whole, no Pause (width/height ${ratio}, Pause ${pause})`,
    );
    await page.close();
  }

  // ── reduced motion ──────────────────────────────────────────────────────
  {
    const page = await open(STUDY, { width: 1440, height: 900, reduced: true });
    const moving = await page.evaluate(() =>
      [".scroll-cue__drop", ".rise", ".enter", ".shot__unveil", ".hero-word"]
        .map((sel) => [sel, document.querySelector(sel)])
        .filter(([, el]) => el && getComputedStyle(el).animationName !== "none")
        .map(([sel]) => sel),
    );
    check(moving.length === 0, `reduced motion stops every loop and reveal${moving.length ? ` (still animating: ${moving.join(", ")})` : ""}`);
    await page.close();
  }
}
