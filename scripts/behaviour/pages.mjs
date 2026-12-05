/** A secondary page's chrome: the scroll cue and chapter bar at desktop, the cue on tablets and not on phones, and reduced motion stopping every loop and reveal. */
import { becomes, check, open, ROUTES, scrollTo, STUDY } from "./harness.mjs";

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
  // ── a tablet's hero fits above the cue, on every page ───────────────────
  // The cue holds at the foot of the screen, so whatever reaches it is
  // covered. On a tablet a hero fits its screen instead: a shot takes the
  // height left, and the overview tightens on a short window. An element
  // the cue overlaps is a failure; one clipped inside its frame is not.
  for (const [width, height] of [[768, 1024], [1024, 768], [810, 1080], [820, 1180], [1180, 820], [834, 1194], [800, 1280]]) {
    const hits = [];
    for (const path of ROUTES) {
      const page = await open(path, { width, height });
      await new Promise((r) => setTimeout(r, 1200));
      const hit = await page.evaluate(() => {
        const d = document.querySelector(".scroll-cue")?.getBoundingClientRect();
        if (!d) return "no cue";
        const seen = (el) => {
          const b = el.getBoundingClientRect();
          const frame = el.closest(".shot-frame")?.getBoundingClientRect();
          const bottom = frame ? Math.min(b.bottom, frame.bottom) : b.bottom;
          return b.width > 0 && bottom > d.top && b.top < d.bottom && b.right > d.left && b.left < d.right;
        };
        const over = [...document.querySelectorAll("#top h1, #top p, #top img, #top a, #top dt, #top dd, #top li")]
          .filter((el) => !el.closest(".scroll-cue-dock") && getComputedStyle(el).visibility !== "hidden" && seen(el));
        return over.length ? over[0].tagName.toLowerCase() : null;
      });
      if (hit) hits.push(`${path} (${hit})`);
      await page.close();
    }
    check(hits.length === 0, `${width}x${height}: the cue covers nothing in any hero${hits.length ? ` — ${hits.join(", ")}` : ""}`);
  }

  // ── a phone's and a tablet's first line, the same on every page ─────────
  // 40px under the bar: the overview's portrait and every page's kicker.
  for (const [width, height] of [[390, 844], [820, 1180]]) {
    const tops = [];
    for (const path of ROUTES) {
      const page = await open(path, { width, height });
      tops.push(
        await page.evaluate(async () => {
          // Measured at rest: the kicker rises into place, and the loops
          // (the marquee, the status dot) never finish, so they are skipped.
          // Scroll-driven animations never finish either, so only the
          // document timeline's are waited for, and never past 2s.
          await Promise.race([
            Promise.all(
              document
                .getAnimations()
                .filter((a) => a.timeline === document.timeline && a.effect?.getTiming().iterations !== Infinity)
                .map((a) => a.finished.catch(() => {})),
            ),
            new Promise((r) => setTimeout(r, 2000)),
          ]);
          const bar = document.querySelector("header").getBoundingClientRect().bottom;
          // The overview's portrait, or a page's kicker line (the chip's own
          // line, which the chip is centred in).
          const first =
            document.querySelector('#top section[aria-label="Profile"] img') ??
            document.querySelector("#top .chip")?.parentElement;
          return first ? Math.round(first.getBoundingClientRect().top - bar) : null;
        }),
      );
      await page.close();
    }
    check(
      tops.every((t) => t !== null && t === tops[0]),
      `at ${width}x${height} every page's first line starts the same distance under the bar (${tops.join(", ")}px)`,
    );
  }
  // ── a case study's tall capture on a phone ─────────────────────────────
  // It shows through a 16:10 window and pans with a Pause button, like a
  // work card; with reduced motion there is no pan, so it shows whole.
  for (const reduced of [false, true]) {
    const page = await open("/autotrader", { width: 390, height: 844, reduced });
    await page.evaluate(() => {
      const f = document.querySelector(".shot-window");
      window.scrollTo(0, window.scrollY + f.getBoundingClientRect().top - 150);
    });
    await new Promise((r) => setTimeout(r, 800));
    const r = await page.evaluate(() => {
      const frame = document.querySelector(".shot-window").getBoundingClientRect();
      return {
        ratio: Math.round((frame.width / frame.height) * 100) / 100,
        pause: document.querySelector('button[aria-label="Pause the scroll"]') !== null,
      };
    });
    check(
      reduced ? !r.pause && r.ratio < 1 : r.pause && r.ratio === 1.6,
      reduced
        ? `/autotrader at 390px, reduced motion: the tall capture shows whole, no Pause (width/height ${r.ratio})`
        : `/autotrader at 390px: the tall capture pans in a 16:10 window with Pause (width/height ${r.ratio}, Pause ${r.pause})`,
    );
    await page.close();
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
