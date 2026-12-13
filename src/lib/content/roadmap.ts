import "server-only";

import { CLOSED_GAPS } from "@/lib/content/closed-gaps";
import { REPO_HREF } from "@/lib/content/profile";
import type {
  DirectionStage,
  GapView,
  Horizon,
  OpenGap,
  RoadmapGroup,
  RoadmapItem,
  Source,
} from "@/types/content";

/**
 * The roadmap: where the studio is heading, what shipped, what's in progress,
 * what comes next.
 *
 * Every item carries its sources: a pull request, a file in a public
 * repository, or a live page. Each was checked against main and the live
 * sites on 2026-12-12 (riflessiautocare 60635d8, driftpilot-site 9870eb5).
 * Horizons follow one rule each:
 *  - shipped: merged to main or live on the site. At most three, newest
 *    first (getRoadmap enforces both); prune anything past ~60 days.
 *  - now: an open pull request. When it merges, move it to shipped. If that
 *    ships every fix for a gap, the build stops until the gap moves to
 *    closed-gaps.ts with its closed date and pull requests.
 *  - next: on a repository's roadmap with a priority, and not started.
 *  - later: waiting on a named condition.
 * Nothing sits in "now" without a pull request to point at.
 */

const DRIFTPILOT = REPO_HREF.driftpilot;
const RIFLESSI = REPO_HREF.riflessi;

const RIFLESSI_ROADMAP = (item: number): Source => ({
  label: `Riflessi roadmap, item ${item}`,
  href: `${RIFLESSI}/blob/main/ai-context/05-roadmap.md#engineering-protection`,
});
const DRIFTPILOT_BACKLOG = (item: string): Source => ({
  label: `DriftPilot backlog, ${item}`,
  href: `${DRIFTPILOT}/blob/main/docs/maintenance/ROADMAP.md#9-prioritized-maintenance-backlog`,
});
const DRIVE: Source = { label: "driftpilot.ca/automotive", href: "https://driftpilot.ca/automotive" };

export const ROADMAP_LEDE =
  "My studio’s plan across its two live sites. Each item links to the pull request, repository file or live page behind it.";

const DIRECTION: DirectionStage[] = [
  {
    name: "Framework",
    project: "DriftPilot",
    summary: "I built the studio site so theme, content and fonts swap out for the next client.",
    done: true,
    statusLabel: "Built · Jun – Jul 2026",
    source: { label: "DriftPilot’s charter", href: `${DRIFTPILOT}/blob/main/ai-context/00-charter.md` },
  },
  {
    name: "Proof",
    project: "Riflessi",
    summary: "The second site reused that foundation and reached a full first build in five weeks.",
    done: true,
    // "Built", not "Done": Riflessi's own launch gate (real pricing, its own
    // photography) is still open in its roadmap.
    statusLabel: "Built · Jul – Sep 2026",
    source: { label: "The Riflessi case study", href: "/work/riflessi" },
  },
  {
    name: "Drive",
    project: "Dealer platform",
    // driftpilot.ca's own words for the plan, and nothing more.
    summary: "Driftpilot Drive: inventory sync and display, lead capture and CRM routing in one platform.",
    done: false,
    statusLabel: "In development · early access open",
    source: DRIVE,
  },
];

const HORIZONS: readonly { horizon: Horizon; title: string; meaning: string }[] = [
  { horizon: "shipped", title: "Shipped", meaning: "Merged to main or live on the site, newest first." },
  { horizon: "now", title: "In progress", meaning: "In an open pull request you can read." },
  {
    horizon: "next",
    title: "Next",
    meaning: "I haven’t started these. Each sits on its repository’s roadmap with a priority.",
  },
  { horizon: "later", title: "Later", meaning: "Each waits on the condition in its line." },
];

const ITEMS: RoadmapItem[] = [
  {
    id: "riflessi-intro",
    title: "An intro on Riflessi’s homepage while the car loads",
    project: "Riflessi",
    horizon: "shipped",
    shippedOn: "2026-12-11",
    detail:
      "A full-screen intro lifts when the car is ready: after 2.5 seconds at the earliest, 4 at the latest. A soft light follows the cursor or a finger, and the copy tells visitors the light is theirs to move. Skip or Escape lifts it. A reload, the back button and reduced motion never see it.",
    sources: [
      { label: "riflessiautocare #28", href: `${RIFLESSI}/pull/28` },
      { label: "v1.2.0", href: `${RIFLESSI}/releases/tag/v1.2.0` },
    ],
  },
  {
    id: "riflessi-axe-fixes",
    title: "Cleared the accessibility violations axe found on Riflessi",
    project: "Riflessi",
    horizon: "shipped",
    shippedOn: "2026-12-11",
    detail:
      "Each page has one <main> landmark, and the phone booking bar is a labelled nav. The footer credit went from 3.73:1 contrast to about 6.9:1, and the showcase carousel reads as a list again. axe reported 0 violations on the five pages checked.",
    sources: [
      { label: "riflessiautocare #30", href: `${RIFLESSI}/pull/30` },
      { label: "v1.2.0", href: `${RIFLESSI}/releases/tag/v1.2.0` },
    ],
  },
  {
    id: "riflessi-interactive-car",
    title: "The light on Riflessi’s homepage car follows the cursor or a finger",
    project: "Riflessi",
    horizon: "shipped",
    // #27 merged 01:15 UTC on 11 Dec, the afternoon of the 10th in Vancouver;
    // Riflessi's release notes date it 2026-12-10.
    shippedOn: "2026-12-10",
    detail:
      "Move the cursor, or drag a finger on a phone, and the reflections slide across the paint. The camera rests on each act while its copy is on screen. Phones and tablets get the car too, about 1.7 MB loaded after the page, or behind the intro on a first visit. Reduced motion, data saver and low-powered devices keep the static page.",
    sources: [
      { label: "riflessiautocare #27", href: `${RIFLESSI}/pull/27` },
      { label: "#25", href: `${RIFLESSI}/pull/25` },
      { label: "v1.1.0", href: `${RIFLESSI}/releases/tag/v1.1.0` },
      { label: "Release notes", href: `${RIFLESSI}/blob/main/ai-context/11-release-notes.md` },
    ],
  },
  {
    id: "riflessi-lead-tests",
    title: "Tests for Riflessi’s retries, timeout, honeypot and validation",
    project: "Riflessi",
    horizon: "next",
    detail:
      "Its suites cover how a lead is shaped for Formspree, the unverified flag, the timing gate, the free-text limits, and giving up at once on a rejected lead. Nothing yet tests the retries on a server error, the timeout, the honeypot or the other field rules.",
    sources: [RIFLESSI_ROADMAP(1)],
  },
  {
    id: "riflessi-lighthouse",
    title: "A Lighthouse budget in Riflessi’s CI",
    project: "Riflessi",
    horizon: "next",
    detail: "I’ll port DriftPilot’s budgets, so a slow change turns the pull request red.",
    sources: [RIFLESSI_ROADMAP(2)],
  },
  {
    id: "lead-alerts-and-monitoring",
    title: "A failed-booking alert, then error monitoring for both sites",
    project: "Both",
    horizon: "next",
    detail:
      "A failed Riflessi booking will post to Slack, as DriftPilot’s leads do. Error monitoring with alerting for both sites comes after.",
    sources: [RIFLESSI_ROADMAP(4), DRIFTPILOT_BACKLOG("P0-3")],
  },
  {
    id: "driftpilot-og-images",
    title: "Per-route share images on DriftPilot",
    project: "DriftPilot",
    horizon: "next",
    detail: "One global Open Graph image serves every route.",
    sources: [DRIFTPILOT_BACKLOG("P1-2")],
  },
  {
    id: "driftpilot-lighthouse-coverage",
    title: "Lighthouse on DriftPilot’s /process and /automotive",
    project: "DriftPilot",
    horizon: "next",
    detail: "The gate checks three pages: the home page, /pricing and /contact.",
    sources: [DRIFTPILOT_BACKLOG("P1-5")],
  },
  {
    id: "scoped-csp",
    title: "A scoped Content-Security-Policy on both sites",
    project: "Both",
    horizon: "next",
    detail: "Neither site sends one. Riflessi’s has to allow its 3D stage and analytics scripts.",
    sources: [
      RIFLESSI_ROADMAP(3),
      { label: "DriftPilot roadmap", href: `${DRIFTPILOT}/blob/main/ai-context/05-roadmap.md` },
    ],
  },
  {
    id: "cms-adapter",
    title: "Switch on the CMS adapter",
    project: "Both",
    horizon: "later",
    detail:
      "DriftPilot keeps an inactive adapter behind its typed accessors. Both sites leave the CMS off until editing them needs one.",
    sources: [
      { label: "DriftPilot roadmap", href: `${DRIFTPILOT}/blob/main/ai-context/05-roadmap.md#deferred-intentionally` },
      { label: "Riflessi roadmap", href: `${RIFLESSI}/blob/main/ai-context/05-roadmap.md#deferred-intentionally` },
    ],
  },
  {
    // Groundwork is private, so the detail says so rather than linking it.
    // Owner confirmed the status on 2026-12-11.
    id: "driftpilot-drive",
    title: "Driftpilot Drive",
    project: "Drive",
    horizon: "later",
    detail:
      "In development, not fully built. The groundwork, a site framework that reads its pages from headless WordPress, is in a private repository. Early access is open on driftpilot.ca; I’ll release Drive once that framework is ready.",
    sources: [DRIVE],
  },
];

const GAPS: OpenGap[] = [
  {
    gap: "Thin tests on the second site",
    consequence:
      "Riflessi’s retries on a server error, its timeout and its honeypot have no tests, and its validation tests stop at the free-text limits. A change there could stop bookings arriving and CI wouldn’t notice.",
    fixedBy: ["riflessi-lead-tests"],
  },
  {
    gap: "No error monitoring",
    consequence:
      "Neither site alerts anyone when something fails at runtime, except DriftPilot’s failed leads, which post to Slack. A failed Riflessi booking survives only in a short-lived log, unless the visitor sends the pre-filled email.",
    fixedBy: ["lead-alerts-and-monitoring"],
  },
  {
    gap: "No perf gate on the second site",
    consequence:
      "Riflessi ships without the Lighthouse budget that guards DriftPilot, so regressions can reach the live site unnoticed.",
    fixedBy: ["riflessi-lighthouse"],
  },
  {
    gap: "No CMS yet",
    consequence: "Content lives in typed accessors, so a copy change ships as a pull request and a deploy.",
    fixedBy: ["cms-adapter"],
  },
  {
    // Both sites post leads to Formspree (driftpilot-site 08-decisions.md
    // calls it "the live webhook"; riflessiautocare 08-decisions.md,
    // 2026-09-28). Only Riflessi's log records a mitigation: the owner checks
    // the spam tab weekly rather than paying for "Relaxed" filtering.
    gap: "Formspree can drop a real lead as spam",
    consequence:
      "Both sites deliver leads through Formspree. When its filter marks a real lead as spam, the visitor still sees success, no email goes out, and the site can’t tell.",
    mitigation: "For Riflessi, I check Formspree’s spam tab weekly until there’s a track record.",
  },
];

export async function getDirection(): Promise<DirectionStage[]> {
  return DIRECTION;
}

/**
 * The horizon rules, held here so the page, its list and the landing all
 * read one answer:
 *  - a shipped date needs the pull request that merged it;
 *  - shipped keeps at most three items, newest first;
 *  - a horizon with no items is left out, so nothing counts or heads an
 *    empty section.
 * The build stops on the first two.
 */
export async function getRoadmap(): Promise<RoadmapGroup[]> {
  for (const item of ITEMS) {
    if (item.shippedOn !== undefined && !item.sources.some((s) => /\/pull\/\d+$/.test(s.href))) {
      throw new Error(`Roadmap item "${item.id}" shows a shipped date but cites no pull request`);
    }
  }
  const shipped = ITEMS.filter((item) => item.horizon === "shipped");
  if (shipped.length > 3) {
    throw new Error(`Shipped keeps at most three items; it has ${shipped.length}. Prune the oldest.`);
  }
  const dated = shipped.filter((item) => item.shippedOn !== undefined);
  for (let i = 1; i < dated.length; i++) {
    const [above, below] = [dated[i - 1]!, dated[i]!];
    if (above.shippedOn! < below.shippedOn!) {
      throw new Error(
        `Shipped runs newest first: "${above.id}" (${above.shippedOn}) sits above "${below.id}" (${below.shippedOn})`,
      );
    }
  }
  return HORIZONS.map((h) => ({ ...h, items: ITEMS.filter((item) => item.horizon === h.horizon) })).filter(
    (group) => group.items.length > 0,
  );
}

/**
 * The gaps as the page shows them: open ones first, in written order, each
 * fix resolved to its roadmap item; then the closed ones from closed-gaps.ts.
 * The build stops on anything that would put a wrong or dead line on the page:
 *  - a fix that names no roadmap item;
 *  - an open gap whose fixes have all shipped, which belongs in
 *    closed-gaps.ts with its closed date and pull requests;
 *  - more than three closed gaps, or closed gaps out of newest-first order;
 *  - a closed gap whose date isn't YYYY-MM-DD, or whose evidence isn't a
 *    pull request.
 */
export async function getGaps(): Promise<GapView[]> {
  const byId = new Map(ITEMS.map((item) => [item.id, item]));
  if (byId.size !== ITEMS.length) {
    const ids = ITEMS.map((item) => item.id);
    const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
    throw new Error(`Roadmap item ids must be unique; repeated: ${repeated.join(", ")}`);
  }

  const open = GAPS.map((gap): GapView => {
    if (gap.fixedBy === undefined) {
      return { state: "mitigated", gap: gap.gap, consequence: gap.consequence, mitigation: gap.mitigation };
    }
    const items = gap.fixedBy.map((id) => {
      const item = byId.get(id);
      if (!item) throw new Error(`Gap "${gap.gap}" is fixed by "${id}", which is not a roadmap item`);
      return item;
    });
    if (items.every((item) => item.horizon === "shipped")) {
      throw new Error(
        `Every fix for "${gap.gap}" has shipped: move it to closed-gaps.ts with its closed date and pull requests`,
      );
    }
    return {
      state: "open",
      gap: gap.gap,
      consequence: gap.consequence,
      fixes: items.map(({ id, title }) => ({ id, title })),
    };
  });

  if (CLOSED_GAPS.length > 3) {
    throw new Error(`Closed gaps keep at most three; there are ${CLOSED_GAPS.length}. Remove the oldest.`);
  }
  CLOSED_GAPS.forEach((gap, i) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(gap.closedOn)) {
      throw new Error(`Closed gap "${gap.gap}" has closedOn "${gap.closedOn}"; use YYYY-MM-DD`);
    }
    const bad = gap.closedBy.filter((source) => !/\/pull\/\d+$/.test(source.href));
    if (bad.length > 0) {
      throw new Error(`Closed gap "${gap.gap}" cites ${bad.map((b) => b.href).join(", ")}; its evidence must be pull requests`);
    }
    const above = CLOSED_GAPS[i - 1];
    if (above && above.closedOn < gap.closedOn) {
      throw new Error(`Closed gaps run newest first: "${above.gap}" (${above.closedOn}) sits above "${gap.gap}" (${gap.closedOn})`);
    }
  });

  return [...open, ...CLOSED_GAPS.map((gap): GapView => ({ state: "closed", ...gap }))];
}
