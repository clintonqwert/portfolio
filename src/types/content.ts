/**
 * The contract between content and presentation.
 *
 * Components never import content modules directly — they receive these shapes
 * as props. Changing anything here is a deliberate act: it is the seam that lets
 * the content source be replaced without touching a page or a component.
 */

/** A measured figure. Every one of these is checkable against a repository. */
export interface Stat {
  /** The number itself, pre-formatted for display (e.g. "19.07 MB → 2.05 MB"). */
  value: string;
  /** What it measures, in two or three words. */
  label: string;
  /** Optional qualifier shown beneath the label. */
  detail?: string;
}

/** A row in a threshold table — an assertion and its current state. */
export interface Assertion {
  name: string;
  threshold: string;
  /** Current measured state, or "passing" when the assertion simply holds. */
  state: string;
  /** Renders the state in the "measured" style rather than the "passing" style. */
  measured?: boolean;
}

/** One position in the track record. */
export interface Role {
  period: string;
  title: string;
  org: string;
  summary: string;
}

/** A grouped list of tools or practices. */
export interface StackGroup {
  name: string;
  items: string;
}

/** A short principle shown in the practice grid. */
export interface Principle {
  title: string;
  body: string;
}

/**
 * One claim in the landing's proof strip: the capability it proves, the
 * claim, and the page that owns the fact. At most one carries a figure,
 * which is the page's one key figure and takes the accent.
 */
export interface ProofPoint {
  label: string;
  claim: string;
  /** Set apart and large, before the claim. */
  figure?: string;
  /** A caveat the claim cannot be read without, e.g. a private repository. */
  note?: string;
  /** The page that owns the fact; the whole claim links to it. */
  href?: string;
  /**
   * Where a claim rests on several things a reader can open, each one, so
   * every part is a click away ("two live sites" links both sites).
   */
  sources?: Source[];
}

/** A Project OS role, as the AI card and /standard describe it. */
export interface AgentRole {
  term: string;
  writes: boolean;
  /** What the role hands back. */
  returns: string;
}

/** A featured project on the landing page, named by the capability it proves. */
export interface FeaturedWork {
  name: string;
  capability: string;
  text: string;
  stack: readonly string[];
  href: string;
  /** The specific call to action: "Read the DriftPilot case study". */
  cta: string;
  /** Key into the work previews, for a card that shows a live page. */
  preview?: string;
  /** A recording instead, where the page's motion is the point. */
  video?: VideoSlot;
  /** For the AI card, which shows the roles instead of a page. */
  roles?: AgentRole[];
}

/** An image with the facts a frame needs to show it honestly. */
export interface ImageSlot {
  src: string;
  /** A placeholder's only: where the real asset belongs once it exists. */
  target?: string;
  alt: string;
  /** Intrinsic pixels, so a frame reserves the image's exact shape before it loads. */
  width: number;
  height: number;
  isPlaceholder: boolean;
  /**
   * Where the capture was taken, as a reader would type it, and the page to
   * open. A screenshot you can click through to is proof; one you cannot is a
   * picture of a claim.
   */
  source?: { label: string; href: string };
}

/**
 * A work card's screenshot: the top of a page, shown at rest, and the whole
 * page, fetched only when a reader shows intent to pan it. The window is a
 * crop of the page's top, so the two line up and the swap cannot be seen.
 */
export interface WorkPreview {
  window: ImageSlot;
  page: ImageSlot;
}

/**
 * A short screen recording of a live site, shown as a figure. For what a
 * still cannot show: motion driven by the reader's own scroll.
 */
export interface VideoSlot {
  /** H.264 MP4 — the one format every browser, iOS included, plays. */
  src: string;
  /** The recording's own first frame, so pressing play does not jump. */
  poster: string;
  /** What the recording shows, for assistive tech; the caption says why. */
  label: string;
  /** Intrinsic pixels, so the frame reserves the recording's shape. */
  width: number;
  height: number;
  /** The live page it was recorded from. */
  source?: { label: string; href: string };
}

/**
 * A figure placed inside a passage, with a line saying what it shows: a
 * screenshot, or a recording where motion is the point. Not "Figure": that
 * name was the old deck's stat component, and Figures.tsx has a Figures.
 */
export type PassageFigure =
  | { image: ImageSlot; video?: never; caption: string }
  | { video: VideoSlot; image?: never; caption: string };

/** A term and what it means — the rows of a `Passage.list`. */
export interface PassageTerm {
  term: string;
  detail: string;
}

/** A body paragraph, optionally introduced by a subheading. */
export interface Passage {
  heading?: string;
  /** Paragraphs. Inline emphasis is expressed with the marks below. */
  paragraphs: string[];
  /**
   * An optional term list rendered after the paragraphs. Some claims are
   * structurally a list — five roles and their permissions, three omissions and
   * their reasons — and prose hides that shape from a reader who is skimming.
   */
  list?: PassageTerm[];
  /**
   * A short linear flow, rendered as labelled boxes joined by arrows. Reserved
   * for the handful of places where the architecture actually IS a sequence —
   * a pull request moving through a CI gate, a record moving through a service.
   * That is evidence of a real mechanism, which is what earns it a diagram;
   * a decorative box-and-arrow graphic with nothing behind it would not.
   */
  diagram?: string[];
  /**
   * A screenshot of the thing the passage describes, shown under its prose.
   * Placed in the chapter it illustrates rather than in a gallery at the end,
   * so the evidence sits next to the claim it is evidence for.
   */
  figure?: PassageFigure;
}

/**
 * A case study. `slug` is the route segment; `rail` is the mono sidebar that
 * runs alongside the prose on wide viewports.
 */
export interface CaseStudy {
  slug: string;
  /** Short name used in navigation. */
  name: string;
  /** Sentence-case headline — the argument the case study makes. */
  headline: string;
  /** One-line summary used on the home page and in metadata. */
  summary: string;
  /** For search results and link previews, where the headline or summary is too long to show whole. */
  search?: { title?: string; description?: string };
  period: string;
  /** Live URL without protocol, or null when nothing is publicly reachable. */
  liveUrl: string | null;
  /** Public source repository without protocol, or null. */
  repoUrl: string | null;
  role: string;
  stack: string[];
  stats: Stat[];
  passages: Passage[];
  /**
   * A caveat shown with the study's figures. Separate from `stats` because a
   * study can have both: Tadvantage has six and a half years worth quoting and
   * no adoption figures.
   */
  note?: string;
  /** Optional assertion table, with its caption. */
  assertions?: {
    caption: string;
    rows: Assertion[];
    /**
     * Where a reader can see the budgets pass for themselves — a public CI
     * run. The thresholds are goals the gate enforces; this is the result.
     */
    evidence?: { label: string; href: string };
  };
  /**
   * Other pages worth reading next. Internal links a reader who is already
   * interested earns for free — Tadvantage points at myGarage, myGarage points
   * back. Kept as an explicit list rather than inline hyperlinks in prose,
   * because passages render as plain paragraphs and staying that way keeps the
   * content layer simple to author and to check.
   */
  related?: { label: string; href: string }[];
}

/** One stop on the reading path: a page the rail links to, in rail order. */
export interface PageLink {
  href: string;
  label: string;
  /** The rail's index for the page, e.g. "02". */
  index: string;
  /** The group heading above it in the rail, when it sits in one. */
  group?: { label: string; href?: string };
  /** A line saying what the page argues — the headline, for a case study. */
  summary?: string;
}

/** Where a roadmap or direction claim can be checked: a PR, a repository file or a live page. */
export interface Source {
  label: string;
  href: string;
}

/**
 * Shipped: merged to main or live on the site. Now: an open pull request.
 * Next: on a repository's roadmap with a priority, not started. Later:
 * waiting on a named condition.
 */
export type Horizon = "shipped" | "now" | "next" | "later";

/** One engineering item on /roadmap. */
export interface RoadmapItem {
  /** Anchor on /roadmap, and what an OpenGap's fixedBy names. */
  id: string;
  title: string;
  project: "DriftPilot" | "Riflessi" | "Both" | "Drive";
  horizon: Horizon;
  /** ISO date (YYYY-MM-DD). Shipped items only. */
  shippedOn?: string;
  detail: string;
  /** At least one: an item nobody can check does not go on the page. */
  sources: readonly [Source, ...Source[]];
}

/** A horizon's heading, what it means, and its items in authored order. */
export interface RoadmapGroup {
  horizon: Horizon;
  title: string;
  meaning: string;
  items: RoadmapItem[];
}

/** One stage of where the studio is heading. */
export interface DirectionStage {
  name: string;
  project: string;
  summary: string;
  /** Solid marker when built, open when planned. */
  done: boolean;
  statusLabel: string;
  source: Source;
}

/**
 * An open weakness and what it costs: either the roadmap items that fix it,
 * or a mitigation until they exist. Never both, never neither.
 */
export type OpenGap = { gap: string; consequence: string } & (
  | { fixedBy: readonly [string, ...string[]]; mitigation?: never }
  | { mitigation: string; fixedBy?: never }
);

/**
 * A fixed weakness, kept on the page struck through. It carries its own
 * evidence, the closing pull requests and date, rather than pointing at
 * roadmap items: Shipped is pruned, and a closed gap must outlive that.
 */
export interface ClosedGap {
  gap: string;
  /** The cost as it was published, shown struck through under the date. */
  consequence: string;
  /** ISO date (YYYY-MM-DD). */
  closedOn: string;
  /** The pull requests that closed it. */
  closedBy: readonly [Source, ...Source[]];
}

/** A gap as the page shows it: each state carries only its own parts. */
export type GapView =
  | { state: "open"; gap: string; consequence: string; fixes: { id: string; title: string }[] }
  | { state: "mitigated"; gap: string; consequence: string; mitigation: string }
  | ({ state: "closed" } & ClosedGap);

/** One way to reach or check the person: an address, and what kind it is. */
export interface ContactLink {
  /** Chooses the icon. The studio's is the DriftPilot DP mark. */
  kind: "email" | "github" | "linkedin" | "studio";
  href: string;
  /** The full address, shown on hover and read in the link's name. */
  address: string;
  /** The short label: "Email", "GitHub", "DriftPilot". */
  label: string;
}

/**
 * The profile the chrome shows: the desktop rail, the phone menu and the
 * overview's phone profile all draw from this one shape.
 */
export interface ProfileSummary {
  name: string;
  role: string;
  /** Where, as a region ("Metro Vancouver"), shown beside a pin. */
  area: string;
  /** A status ("Open to work") and the roles it covers, shown as two lines. */
  availability: { status: string; roles: string };
  portrait: { src: string; alt: string };
  resumeHref: string;
  contacts: ContactLink[];
}

/** A page in the rail, and in every list drawn from it (the sheet, the reading path). */
export interface NavLink {
  kind: "link";
  href: string;
  label: string;
  /** Mono index shown in the rail. These are ordered views, not decoration. */
  index: string;
  /** Nested under the heading directly above it, rather than a top-level view. */
  indent?: boolean;
}

/**
 * A section label above a cluster of related links — AutoTrader.ca above
 * Tadvantage/myGarage/Luxury tax, DriftPilot Studio above DriftPilot/Riflessi.
 * (Numbers are the rail's, and every surface that numbers a page — a page's
 * hero, its chapter bar, the close that offers it next —
 * takes them from here.)
 * Not itself a numbered view: it carries no index unless it is also a real
 * page (`href` set), in which case it is both the label and the umbrella
 * page's own link.
 */
export interface NavHeading {
  kind: "heading";
  label: string;
  href?: string;
  index?: string;
}

/** The rail's entries, in order: page links, and the headings above their groups. */
export type NavEntry = NavLink | NavHeading;
