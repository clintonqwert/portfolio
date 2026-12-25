/** The landing page: its first screen, the work cards, their pan on hover and playing on a phone (with Pause), and reduced motion. */
import { becomes, blockedByCue, check, coveredByCue, DRIFTPILOT_CARD, DRIFTPILOT_PAGE, open, settle, TABLETS, visit } from "./harness.mjs";

export async function run() {
  // ── the landing's first screen ──────────────────────────────────────────
  // The two things a reader came to do: the primary action lands on the
  // work, and the résumé is a real PDF. At rest nothing is fetched that is
  // not shown: no work card's whole page, and not the recording, which waits
  // until it is half on screen. Negative checks, so each waits out a settle.
  for (const [width, height] of [[390, 844], [1024, 768], [1440, 900], [1920, 1080]]) {
    const page = await open("/", { width, height });
    const r = await page.evaluate(async () => {
      const primary = document.querySelector('#top a[href="#work"]');
      const resume = document.querySelector('#top a[download][href$=".pdf"]');
      const res = resume ? await fetch(resume.getAttribute("href")) : null;
      return {
        primary: primary !== null && document.getElementById("work") !== null,
        resume: res ? `${res.status} ${res.headers.get("content-type")}` : "missing",
      };
    });
    check(r.primary, `landing ${width}x${height}: "View selected work" leads to #work`);
    check(/^200 application\/pdf/.test(r.resume), `landing ${width}x${height}: the résumé action serves the PDF (${r.resume})`);

    await new Promise((r) => setTimeout(r, 500));
    const rest = await page.evaluate(() => ({
      pages: [...document.querySelectorAll("img.work-shot__image")].filter((i) => i.getAttribute("src")).length,
      // A sized image with no source draws a broken-image icon; at rest the
      // page image must draw nothing at all over its window.
      drawn: [...document.querySelectorAll("img.work-shot__image")].filter((i) => getComputedStyle(i).visibility !== "hidden").length,
      video: performance.getEntriesByType("resource").some((e) => e.name.endsWith(".mp4")),
    }));
    check(rest.pages === 0, `landing ${width}x${height} fetches no whole-page preview at rest (${rest.pages} loaded)`);
    check(rest.drawn === 0, `landing ${width}x${height} draws no empty page image over a window at rest (${rest.drawn} drawn)`);
    check(!rest.video, `landing ${width}x${height} fetches no recording at rest`);
    await page.close();
  }
  // ── the work cards ──────────────────────────────────────────────────────
  // Four cards, each with one link named for where it goes ("Read the …
  // case study", "See the AI workflow"), so a screen reader hears four
  // specific links rather than four "Read more"s. Side by side, their
  // pictures share one height, so the text under them starts on one line.
  for (const [width, height] of [[1024, 768], [1440, 900], [1920, 1080]]) {
    const page = await open("/", { width, height });
    const r = await page.evaluate(() => {
      const cards = [...document.querySelectorAll(".work-card")];
      const links = cards.map((c) => [...c.querySelectorAll("a[href]")].map((a) => a.textContent.trim()));
      const rows = new Map();
      for (const card of cards) {
        const row = Math.round(card.getBoundingClientRect().top);
        const picture = Math.round(card.firstElementChild.getBoundingClientRect().height);
        rows.set(row, [...(rows.get(row) ?? []), picture]);
      }
      return {
        count: cards.length,
        named: links.every((l) => l.length === 1 && /^(Read|See) the /.test(l[0])),
        links: links.map((l) => l.join(" | ")),
        // 1px of slack: a bordered frame rounds a pixel off a 16:9 one.
        uneven: [...rows.values()].filter((h) => Math.max(...h) - Math.min(...h) > 1),
      };
    });
    check(r.count === 4 && r.named, `landing ${width}x${height}: 4 work cards, each one specific link (${r.links.join("; ")})`);
    check(r.uneven.length === 0, `landing ${width}x${height}: cards side by side have pictures of one height (${JSON.stringify(r.uneven)})`);
    await page.close();
  }
  // ── a work card's screenshot: loads and pans on hover ──────────────────
  {
    const page = await open("/", { width: 1920, height: 1080 });
    await (await page.$(DRIFTPILOT_CARD)).hover();
    const panned = await becomes(
      page,
      (sel) => new DOMMatrix(getComputedStyle(document.querySelector(sel)).transform).m42 < -20,
      DRIFTPILOT_PAGE,
      3000,
    );
    const state = await page.evaluate((sel) => ({
      hover: matchMedia("(hover: hover)").matches,
      y: Math.round(new DOMMatrix(getComputedStyle(document.querySelector(sel)).transform).m42),
    }), DRIFTPILOT_PAGE);
    check(panned, `hovering a work card pans its screenshot (hover media ${state.hover}, moved ${state.y}px)`);
    const loaded = await becomes(
      page,
      (sel) => {
        const img = document.querySelector(sel);
        return img?.getAttribute("src") && img.complete && img.naturalWidth > 0 && getComputedStyle(img).visibility === "visible";
      },
      DRIFTPILOT_PAGE,
    );
    check(loaded, "hovering a work card fetches its whole-page preview and shows it once it arrives");
    await page.close();
  }
  // ── the skills strip under reduced motion ───────────────────────────────
  // It stands still there, so it has to show every skill at once. It was cut
  // off at its width instead, and 12 of 21 skills could not be seen at 1280px.
  for (const [width, height] of [[390, 844], [820, 1180], [1024, 768], [1180, 820], [1366, 768], [1440, 900]]) {
    const page = await open("/", { width, height, reduced: true });
    const r = await page.evaluate(() => {
      const strip = document.querySelector('section[aria-label="Skills"]');
      const box = strip.getBoundingClientRect();
      const skills = [...strip.querySelectorAll("li")].filter((el) => el.checkVisibility() && !el.closest("[aria-hidden='true']"));
      const cut = skills.filter((el) => {
        const b = el.getBoundingClientRect();
        return b.left < box.left - 1 || b.right > box.right + 1 || b.top < box.top - 1 || b.bottom > box.bottom + 1;
      });
      return { count: skills.length, cut: cut.length, isFaded: getComputedStyle(strip).maskImage !== "none" };
    });
    check(
      r.count > 0 && r.cut === 0 && !r.isFaded,
      `reduced motion shows every skill at ${width}x${height} (${r.count - r.cut} of ${r.count}${r.isFaded ? ", ends faded out" : ""})`,
    );
    await page.close();
  }
  // ── the cue covers nothing on the landing, with and without motion ──────
  // Beside the sidebar it always shows, so the hero has to leave it room. With
  // no sidebar it stays away rather than sit on the text. Reduced motion is its
  // own case: the strip wraps there and is taller. Beyond the tablets: their
  // screens less the browser's bars, half a desktop screen, the smallest
  // laptops, and either side of the height where the wrapped strip loosens.
  for (const reduced of [false, true]) {
    const page = await open("/", { width: 1440, height: 900, reduced });
    for (const [width, height] of [...TABLETS, [768, 950], [960, 900], [1180, 720], [1280, 720], [1366, 768], [1024, 832], [1280, 832], [1024, 860], [1180, 853], [1024, 900], [1440, 900]]) {
      await page.setViewport({ width, height });
      await visit(page, "/");
      await settle(page);
      const hit = await coveredByCue(page);
      const blocked = await blockedByCue(page);
      const isShown = await page.evaluate(() => {
        const link = document.querySelector(".scroll-cue__link");
        return link.checkVisibility() && link.dataset.away === "false";
      });
      const motion = reduced ? " with reduced motion" : "";
      check(!hit, `the cue covers nothing on / at ${width}x${height}${motion}${hit ? ` (${hit})` : ""}`);
      check(blocked.length === 0, `the cue's box blocks no link on / at ${width}x${height}${motion}${blocked.length ? ` (${blocked.join(", ")})` : ""}`);
      if (width >= 1024) check(isShown, `the cue shows on / beside the sidebar at ${width}x${height}${motion}`);
    }
    await page.close();
  }
  // ── the overview stacked: profile, and playing screenshots ─────────────
  // A phone, and the edge of the stacked layout from both sides of its
  // breakpoint: 1023px, and 1100px at a 20px default font, where the rem
  // breakpoint (64rem = 1280px there) still stacks the cards. The layout
  // comes from the lg rules, the pan from work-shot.css and the loader
  // from PreviewLoader; all three have to agree on where "stacked" ends.
  for (const { width, height, font, reduced = false, saveData = false } of [
    { width: 390, height: 844 },
    { width: 390, height: 844, reduced: true },
    { width: 390, height: 844, saveData: true },
    { width: 1023, height: 800 },
    { width: 1100, height: 800, font: 20 },
  ]) {
    const page = await open("/", { width, height, reduced, font, saveData });
    const at = `${width}px${font ? ` at a ${font}px default font` : ""}`;
    if (!reduced) {
      const profile = await page.evaluate(() => {
        const card = document.querySelector('section[aria-label="Profile"]');
        const img = card?.querySelector("img");
        return {
          shown: card !== null && getComputedStyle(card).display !== "none",
          portrait: img !== null && img.getBoundingClientRect().width > 0,
          links: card ? card.querySelectorAll("a[href]:not([download])").length : 0,
          resume: card?.querySelector("a[download]") !== null,
          // The résumé is exactly as wide as the row of links above it.
          widths: card
            ? [card.querySelector("ul"), card.querySelector("a[download]")].map((el) =>
                Math.round(el?.getBoundingClientRect().width ?? 0),
              )
            : [0, 1],
        };
      });
      check(
        profile.shown && profile.portrait && profile.links === 4 && profile.resume && profile.widths[0] === profile.widths[1],
        `stacked overview (${at}) shows the profile: portrait, ${profile.links} contact links${profile.resume ? " and the résumé" : ", no résumé"}, links ${profile.widths[0]}px and résumé ${profile.widths[1]}px wide`,
      );
      const shots = await page.evaluate(() => ({
        windows: [...document.querySelectorAll("img.work-shot__window")].filter((i) => i.offsetParent !== null).length,
        recording: document.querySelector(".work-card video") !== null,
      }));
      check(
        shots.windows === 2 && shots.recording,
        `stacked overview (${at}) shows both work screenshots and the recording (${shots.windows} windows, recording ${shots.recording})`,
      );
    }

    // Bring the first shot up the screen and see whether its page loads and pans.
    await page.evaluate(() => {
      const frame = document.querySelector("figure.work-shot");
      window.scrollTo(0, window.scrollY + frame.getBoundingClientRect().top - 300);
    });
    const state = () =>
      page.evaluate(() => {
        const img = document.querySelector("figure.work-shot img.work-shot__image");
        const top = document.querySelector("figure.work-shot img.work-shot__window");
        return {
          loaded: Boolean(img.getAttribute("src")) && img.complete && img.naturalWidth > 0,
          y: Math.round(new DOMMatrix(getComputedStyle(img).transform).m42),
          window: top.complete && top.naturalWidth > 0,
          hidden: getComputedStyle(img).visibility === "hidden",
        };
      });
    if (!reduced && !saveData) {
      const panned = await becomes(page, () => {
        const img = document.querySelector("figure.work-shot img.work-shot__image");
        return (
          img.complete && img.naturalWidth > 0 && getComputedStyle(img).visibility === "visible" &&
          new DOMMatrix(getComputedStyle(img).transform).m42 < -20
        );
      });
      const s = await state();
      check(panned, `stacked (${at}): a card on screen loads its page and plays its pan (loaded ${s.loaded}, moved ${s.y}px)`);

      // The pan's Pause holds the frame, as the recording's does, and Play
      // picks it up again.
      const y = () =>
        page.evaluate(() =>
          Math.round(new DOMMatrix(getComputedStyle(document.querySelector("figure.work-shot img.work-shot__image")).transform).m42),
        );
      const pause = 'button[aria-label="Pause the scroll"]';
      const hasPause = (await page.$(pause)) !== null;
      if (hasPause) await page.click(pause);
      await new Promise((r) => setTimeout(r, 150));
      const held = [await y()];
      await new Promise((r) => setTimeout(r, 700));
      held.push(await y());
      check(hasPause && held[0] === held[1], `stacked (${at}): Pause holds the pan (${held.join(" → ")}px)`);
      // Without a Pause there is no Play to press: report it, don't crash
      // the run on a missing button.
      const play = 'button[aria-label="Play the scroll"]';
      const hasPlay = (await page.$(play)) !== null;
      if (hasPlay) await page.click(play);
      const resumed = hasPlay && await becomes(page, (from) => {
        const img = document.querySelector("figure.work-shot img.work-shot__image");
        return Math.round(new DOMMatrix(getComputedStyle(img).transform).m42) !== from;
      }, held[1]);
      check(resumed, `stacked (${at}): Play picks the pan up again${hasPlay ? "" : " (no Play button)"}`);
    } else if (reduced) {
      await new Promise((r) => setTimeout(r, 800));
      const s = await state();
      check(!s.loaded && s.y === 0, `stacked (${at}), reduced motion: no page fetch and no pan (loaded ${s.loaded}, moved ${s.y}px)`);
      const button = await page.$('button[aria-label$="the scroll"]');
      check(button === null, `stacked (${at}), reduced motion: no pan, so no Pause button`);
      check(s.hidden, `stacked (${at}), reduced motion: the unfetched page image draws nothing (hidden ${s.hidden})`);
    } else {
      // Saving data: the window still shows the page's top; the page itself
      // is never fetched for being scrolled past.
      await new Promise((r) => setTimeout(r, 800));
      const s = await state();
      check(
        s.window && !s.loaded && s.hidden,
        `stacked (${at}), saving data: the window shows, no page is fetched, and the empty page image draws nothing (window ${s.window}, loaded ${s.loaded}, hidden ${s.hidden})`,
      );
    }
    await page.close();
  }
  // ── reduced motion: hovering a card neither pans nor fetches ──────────
  {
    const page = await open("/", { width: 1920, height: 1080, reduced: true });
    await (await page.$(DRIFTPILOT_CARD)).hover();
    await new Promise((r) => setTimeout(r, 1200));
    const after = await page.evaluate((sel) => ({
      moved: new DOMMatrix(getComputedStyle(document.querySelector(sel)).transform).m42,
      hover: matchMedia("(hover: hover)").matches,
      pages: [...document.querySelectorAll("img.work-shot__image")].filter((i) => i.getAttribute("src")).length,
    }), DRIFTPILOT_PAGE);
    // Only meaningful with hover available — otherwise "no pan" proves nothing.
    check(
      after.hover && after.moved === 0 && after.pages === 0,
      `reduced motion: hovering a work card neither pans nor fetches (hover media ${after.hover}, moved ${after.moved}px, ${after.pages} loaded)`,
    );
    await page.close();
  }
}
