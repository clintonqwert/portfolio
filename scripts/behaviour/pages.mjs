/** A secondary page's chrome: the scroll cue and chapter bar at desktop, the cue on tablets and not on phones, and reduced motion stopping every loop and reveal. */
import { becomes, check, open, scrollTo, STUDY } from "./harness.mjs";

export async function run() {
  // ── the scroll cue and chapter bar, desktop ─────────────────────────────
  {
    const page = await open(STUDY, { width: 1440, height: 900 });
    const cueAway = () => document.querySelector(".scroll-cue")?.dataset.away === "true";
    const cueHome = () => document.querySelector(".scroll-cue")?.dataset.away === "false";

    check(await becomes(page, cueHome), "cue is shown on arrival");
    await scrollTo(page, 250);
    check(await becomes(page, cueAway), "cue hides once scrolling starts");
    await scrollTo(page, 0);
    check(await becomes(page, cueHome), "cue returns at the top");

    // The cue links to the first chapter, so its own href names the target.
    const first = await page.evaluate(() =>
      document.querySelector(".scroll-cue")?.getAttribute("href")?.slice(1),
    );
    await page.focus(".scroll-cue");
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
      const b = document.querySelector(".chapterbar");
      return b?.dataset.visible === "true" && (b.textContent ?? "").includes("/");
    });
    check(bar, "chapter bar is shown past the hero, naming the chapter");

    await scrollTo(page, 0);
    check(
      await becomes(page, () => document.querySelector(".chapterbar")?.dataset.visible === "false"),
      "chapter bar leaves again in the hero",
    );
    await page.close();
  }
  // ── the scroll cue: not on a phone, on every tablet ──────────────────────
  // A phone scrolls without being told, so the cue is gone there, upright
  // and on its side (owner, 2026-12-05). A tablet keeps it: shown on arrival,
  // on screen, and gone once scrolling starts. The tablets are the common
  // CSS viewports, upright and on their side: iPad mini, iPad, iPad Air,
  // iPad Pro 11 and 12.9, Galaxy Tab S, and Surface Pro.
  const shown = () => {
    const dock = document.querySelector(".scroll-cue-dock");
    if (!dock || getComputedStyle(dock).display === "none") return false;
    const r = dock.getBoundingClientRect();
    return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight;
  };
  for (const [width, height] of [[375, 812], [390, 844], [430, 932], [844, 390], [932, 430]]) {
    for (const path of [STUDY, "/"]) {
      const page = await open(path, { width, height });
      const hidden = await page.evaluate(() => {
        const dock = document.querySelector(".scroll-cue-dock");
        return dock !== null && getComputedStyle(dock).display === "none";
      });
      check(hidden, `${path} at ${width}x${height} (phone): no scroll cue`);
      await page.close();
    }
  }
  for (const [width, height] of [
    [768, 1024], [1024, 768], [810, 1080], [820, 1180], [1180, 820],
    [834, 1194], [1024, 1366], [1366, 1024], [800, 1280], [912, 1368],
  ]) {
    for (const path of [STUDY, "/"]) {
      const page = await open(path, { width, height });
      const arrived = await becomes(page, shown);
      await scrollTo(page, 250);
      const away = await becomes(
        page,
        () => document.querySelector(".scroll-cue")?.dataset.away === "true",
      );
      check(arrived && away, `${path} at ${width}x${height} (tablet): cue on arrival ${arrived}, gone on scroll ${away}`);
      await page.close();
    }
  }
  // ── reduced motion ──────────────────────────────────────────────────────
  {
    const page = await open(STUDY, { width: 1440, height: 900, reduced: true });
    const moving = await page.evaluate(() =>
      [".scroll-cue-drop", ".rise", ".enter", ".shot", ".hero-word"]
        .map((sel) => [sel, document.querySelector(sel)])
        .filter(([, el]) => el && getComputedStyle(el).animationName !== "none")
        .map(([sel]) => sel),
    );
    check(moving.length === 0, `reduced motion stops every loop and reveal${moving.length ? ` (still animating: ${moving.join(", ")})` : ""}`);
    await page.close();
  }
}
