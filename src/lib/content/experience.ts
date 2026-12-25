import "server-only";

import { AUTOSYNC_INVENTORY_IMAGE } from "@/lib/content/assets";
import { REPO_HREF } from "@/lib/content/profile";
import type { AgentRole, Passage } from "@/types/content";

/**
 * AutoTrader.ca — five years, and the largest single block of experience on
 * this site. It gets a full section rather than a line in the track record
 * because eight months of studio work should not outweigh five years.
 *
 * There are no metrics for this work and none are invented. The measurement
 * caveat in the third passage is deliberate: on a page that publishes its own
 * unfixed gaps, a number that cannot be sourced is worth less than a mechanism
 * that can be explained.
 */
export const AUTOTRADER_RAIL = {
  org: "AutoTrader.ca — AutoSync",
  period: "Jan 2020 – Jun 2025",
  duration: "5 years",
  stack: ["Vue · Node.js", "PHP · MySQL", "Redis · AWS"],
} as const;

/** /autotrader's headline, on the page and its share card. */
export const AUTOTRADER_TITLE = "The cache that finally stuck";

/** /autotrader's lede and meta description. */
export const AUTOTRADER_LEDE =
  "Five years at AutoTrader.ca, after I came over from Convertus with the platform in 2020. The work I’d point you to first is the caching, and the win was stability more than speed.";

export const PROJECT_OS_LEDE =
  "I designed a five-role AI workflow and deliver my work through it. One writes code, the other four only report, and I make the decisions.";



export async function getAutoTraderPassages(): Promise<Passage[]> {
  return [
    {
      heading: "The platform",
      paragraphs: [
        "AutoSync is the platform that runs inventory for Canadian dealerships nationwide. It was a large codebase I didn’t design, shared with other engineers: Vue on the front end, and Node.js, PHP, MySQL and REST APIs behind it. The PHP was our own object-oriented architecture, built in-house with no Laravel or Symfony, so the hard questions were about our own design, with no framework conventions to lean on.",
      ],
      figure: {
        image: AUTOSYNC_INVENTORY_IMAGE,
        caption: "The inventory listing on the platform’s public demo, the page shoppers search.",
      },
    },
    {
      heading: "The caching work",
      paragraphs: [
        "If you look at one thing from these five years, make it the caching. As I saw it, the platform stopped falling over, and that mattered more than any speed-up.",
      ],
      /*
        Problem, ownership, decision, trade-off, rollout, outcome: the shape a
        hiring manager reads a senior engineer's work in (an outside review,
        2026-09-26). Sourced from the platform repository's own history
        (docs/evidence-redis-convertus-2026-09-26.md, private), with nothing
        internal published: no ticket IDs, commit hashes, branch names or the
        plugin author's name.

        Two kinds of claim, kept apart. What the repository shows — the churn
        before, the configuration, the 33 of 36 commits, nothing reverted or
        removed after — is stated as fact, and like the commit counts it is
        private, so the Outcome row says so. Why the churn happened is the
        owner's own account and says so ("As I saw it"). The before-counts are
        no longer published: they came from a keyword search the evidence
        itself said to check before quoting, and were never checked line by
        line (review of #12, P1-2). "~0 downtime" is no longer claimed: nothing backs a
        downtime figure, so none is.
      */
      list: [
        {
          term: "Problem",
          detail:
            "For three years, the object cache kept getting added, removed, swapped for other plugins and reverted, with hotfixes after deploys to switch it back on. As I saw it, the churn was a reaction to downtime.",
        },
        {
          term: "My part",
          detail:
            "I backed out the approach that kept getting reverted, moved the platform to Redis Object Cache Pro and created its repository. I wrote 33 of the 36 commits to the platform’s Redis configuration, and later rolled page caching out across the fleet.",
        },
        {
          term: "Decision",
          detail:
            "A dedicated Redis host in production (I chose not to use a cluster there) and shared clusters in dev and staging. Per-site key prefixes, global groups and non-persistent groups let a fleet of sites share one cache, and I worked through the flush and prefetch settings with the plugin’s author.",
        },
        {
          term: "Trade-off",
          detail:
            "Page caching leaves out the inventory and showroom routes, because those pages can never be served stale.",
        },
        {
          term: "Rollout",
          detail:
            "I proved it out on a separate test network first, load-test configuration included. It went down once during cluster testing, which is why the testing ran separately. It shipped through the release scripts so every dealer site came up the same way, and went live in March 2022. Page caching followed later, rolled out to the whole fleet with WP-CLI and wired into the deploy scripts.",
        },
        {
          term: "Outcome",
          detail:
            "Nobody reverted or removed it in the three years after, right up until I left. Because it held, the team started building on it; a colleague later cached the CARFAX auth token in it. This comes from the private repository’s history, like the commit counts. It isn’t an uptime figure.",
        },
      ],
    },
    {
      heading: "What I can’t tell you",
      paragraphs: [
        "I can count what I wrote, because the repository counts it for me. What I can’t tell you is what the caching did to page speed or conversion. I didn’t own those dashboards, and I didn’t take the numbers with me when I left. So you won’t find a percentage here, and I won’t make one up. What I can describe is the failure mode before, and that it didn’t come back. I’d rather explain how something worked than quote a number I can’t back up.",
      ],
    },
    {
      heading: "The rest of the five years",
      paragraphs: [
        "Outside the caching, I worked on technical SEO for a marketplace where getting dealer inventory found is the product, not a marketing extra. I also built Canada’s luxury tax into every price a shopper sees, and worked on the Ford Model E and CARFAX v3 integrations. The Tadvantage case study has the detail.",
        "All of it was team work. We ran Agile, reviewed every change, and paired when something mattered enough to be worth two people’s time. I reviewed other engineers’ work and had mine reviewed, in a codebase I couldn’t change on my own say-so. That’s the more common way to work, and a different discipline from my studio year. I also mentored engineers through code review and pairing, which is where the review habits on this site come from.",
      ],
    },
    {
      heading: "What I’d do differently",
      paragraphs: [
        "I’d have kept my own record. Since then, every project on this site gets a measurement written in before a feature ships. That habit started with the one question this page can’t answer.",
      ],
    },
  ];
}

/**
 * Project OS — the cross-project standard both sites are built against.
 *
 * Its five delivery roles, each with whether its contract lets it write
 * files. Note the enforcement wording: the four report-only roles are
 * report-only because their role contracts say so, not because tool
 * permissions block them; no role declares `allowed-tools`. Stating that
 * precisely is the point of the section.
 *
 * The "How AI helps with the work" passage lists these, and the role and
 * writer counts are counted from them, so the figures can't disagree with
 * the list.
 */
const PROJECT_OS_ROLES = [
  { term: "Builder", writes: true, returns: "Writes the code" },
  { term: "Reviewer", writes: false, returns: "P0, P1 and P2 findings" },
  { term: "Tester", writes: false, returns: "PASS or FAIL, with evidence" },
  { term: "Auditor", writes: false, returns: "A scored report" },
  { term: "Content strategist", writes: false, returns: "A copy brief" },
] as const;

/**
 * The roles for the landing's AI card. Report-only by role contract: no role
 * declares `allowed-tools`, so nothing in tooling enforces it (profile.ts).
 */
export async function getProjectOsRoles(): Promise<AgentRole[]> {
  return PROJECT_OS_ROLES.map((role) => ({ ...role }));
}

/**
 * These counts feed /standard's hero (PROJECT_OS_RAIL). Documents and lines
 * are entered here; roles are counted from PROJECT_OS_ROLES, as the landing's
 * AI card lists them.
 *
 * Counted on 2026-12-12 at ProjectOS e35a4cb, a private repository, as every
 * tracked .md file outside 04-Product/portfolio-content/ and
 * 04-Product/readme-suggestions/. Those two hold working documents that get
 * deleted once applied, so counting them would make the figure move.
 *
 * The prose still says "five roles, one writes code" in words, so a change to
 * the role list contradicts each of these until they change with it:
 *  - PROJECT_OS_LEDE, which is also /standard's meta description and the
 *    landing's AI card;
 *  - PROJECT_OS_TILE_LEDE, the AI claim in the landing's proof strip;
 *  - the "How AI helps with the work" passage's first paragraph;
 *  - the "Review before anything lands" principle and the "AI & automation"
 *    skills line, both in practice.ts.
 * check:claims does not count, so the build will not catch a mismatch.
 */
const PROJECT_OS_COUNTS = {
  roles: String(PROJECT_OS_ROLES.length),
  documents: "59",
  lines: "4,088",
} as const;

export const PROJECT_OS_RAIL = {
  name: "Project OS",
  documents: `${PROJECT_OS_COUNTS.documents} documents`,
  lines: `${PROJECT_OS_COUNTS.lines} lines`,
  roles: `${PROJECT_OS_COUNTS.roles} agent roles`,
  // One full cycle a reader can open: the reviewer's P1s, the owner's call on
  // recovery, the tester's retry-path bug, and the commits that fixed them.
  example: { label: "driftpilot-site #54", href: `${REPO_HREF.driftpilot}/pull/54` },
  releases: { label: "This site’s, on GitHub", href: `${REPO_HREF.portfolio}/releases` },
} as const;

/**
 * The AI claim in the landing's proof strip, in one line; /standard says the
 * rest. It began as the old deck tile's lede, above four figures that left a
 * reader unable to tell a workflow from a product.
 */
export const PROJECT_OS_TILE_LEDE = "One AI role writes code, four review it, and I decide what ships.";

export async function getProjectOsPassages(): Promise<Passage[]> {
  return [
    {
      heading: "Why I wrote it down",
      paragraphs: [
        "Two projects that share conventions by memory will drift apart. So I wrote the conventions down as one engineering standard for all my projects: stack defaults, the performance budget, testing priorities, and a ranked list of what counts as the source of truth. The last rule on that list: when a document and the code disagree, the code is right and the document is a bug.",
        "The standard sets how I cut a release, too. I tag each release of DriftPilot, Riflessi and this site and publish it on GitHub with its notes, so you can read what changed in every version.",
      ],
    },
    {
      heading: "How AI helps with the work",
      paragraphs: [
        "I designed the five-role AI workflow I deliver with, as part of the same standard. Each role works to a contract that spells out what it may do. One writes code; the other four report findings as P0, P1 or P2, and I decide what ships. It’s how I build software, this site included. It isn’t an AI feature that customers use.",
        "Those limits live in each role’s instructions, not in tool permissions. No role declares allowed-tools, so nothing in the tooling enforces them.",
        "This site keeps one rules file, AGENTS.md, for Codex and Claude Code. CLAUDE.md imports it, so both agents work from the same rules.",
        "The tester works from one rule: the pull request description is a claim, the diff is the truth, and any gap between the two is a finding.",
        "You can read one cycle in full on DriftPilot’s pull request #54: the reviewer flagged that a 200 from Formspree might not prove a lead arrived, the tester found a bug on the retry path, and I chose how a failed lead gets recovered.",
      ],
      list: PROJECT_OS_ROLES.map((role) => ({
        term: role.term,
        detail: role.writes ? "May write files." : "Report-only.",
      })),
    },
    {
      heading: "What’s left out on purpose",
      paragraphs: [
        "The standard also lists what the stack leaves out on purpose. If you don’t write those choices down, whoever joins next argues them all over again. Adding one back takes a written operating need, and “it would be convenient” doesn’t count.",
      ],
      list: [
        // The term is the standard's own ("No CMS", ProjectOS stack.md). The
        // roadmap is the owner's, stated as such, and lives on /roadmap — this
        // list is introduced as what the standard says, so it must not say
        // more than the standard does.
        {
          term: "No CMS",
          detail:
            "Content lives in typed accessors. Left out for now; a CMS is on my roadmap (see Roadmap).",
        },
        { term: "No client-state library", detail: "Server components hold the state." },
        { term: "No component library", detail: "The design system is the tokens." },
      ],
    },
  ];
}
