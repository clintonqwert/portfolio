/**
 * Semantic design tokens.
 *
 * MIRROR RULE: these values are duplicated as CSS custom properties in
 * src/app/globals.css. Nothing enforced the mirror, so it drifted — this file
 * still described a dark slate rail long after the CSS shipped a light one that
 * flips with the theme. scripts/check-tokens.mjs now compares the two and fails
 * the build on a mismatch. Change both together.
 *
 * Components use the semantic Tailwind utilities (bg-raised, text-muted,
 * border-line). Raw hex in a component is a defect.
 *
 * Strategy: monochrome. Every value is chroma 0 on purpose — black ink, white
 * paper, grey for what recedes. Taken from Clinton's own earlier design for
 * this site, where colour arrives only through photography and the interface
 * never competes with it. Hierarchy is weight, case and rule, not hue.
 */
export const colors = {
  /** Workspace background. Sits one step below the panels. */
  surface: "oklch(1 0 0)",
  /** Raised panels. */
  raised: "oklch(1 0 0)",
  /** Recessed strips — table captions. */
  overlay: "oklch(0.963 0 0)",

  /** Fixed navigation rail. Flips with the theme. */
  rail: "oklch(1 0 0)",
  railLine: "oklch(0.78 0 0)",
  railInk: "oklch(0.17 0 0)",
  railMuted: "oklch(0.48 0 0)",

  /** Primary text. #0b1e3f. */
  fg: "oklch(0.17 0 0)",
  /** Secondary text. */
  muted: "oklch(0.48 0 0)",
  /** Metadata only. */
  faint: "oklch(0.52 0 0)",

  /** Hairlines. */
  line: "oklch(0.80 0 0)",
  /** Structural rules. */
  lineStrong: "oklch(0.17 0 0)",

  /** Signal orange, #c04909: the primary action, the key figure, link hover. */
  accent: "oklch(0.56 0.165 42)",
  /** The accent under the pointer, and pressed: both go to ink. */
  accentHover: "oklch(0.17 0 0)",
  accentActive: "oklch(0.17 0 0)",
  /** Text on the accent, and on its hover and pressed fills. */
  accentFg: "oklch(1 0 0)",
  pass: "oklch(0.48 0 0)",
  signal: "oklch(0.17 0 0)",
} as const;

/**
 * Families are loaded by next/font in src/app/layout.tsx, which exposes them as
 * --font-archivo / --font-plex-mono on <html>. One family carries display and
 * body with weight contrast; mono is reserved for data and labels.
 */
export const fonts = {
  display: "var(--font-display)",
  body: "var(--font-body)",
  mono: "var(--font-mono)",
} as const;

/**
 * Type scale. 15px base at 1.5; a 1.25 ratio above it so headings read as
 * headings, and a dense 11–13px band below it for labels and metadata.
 */
export const text = {
  "3xs": "10px",
  "2xs": "11px",
  xs: "12px",
  sm: "13px",
  md: "14px",
  base: "15px",
  lg: "17px",
  xl: "19px",
  "2xl": "23px",
  "3xl": "29px",
  "4xl": "37px",
  "5xl": "46px",
} as const;

/**
 * Spacing is Tailwind's own scale on a 4px base unit: p-2 is 8px, gap-3 is
 * 12px. Recorded here for reference, not for import — there is deliberately no
 * second scale left to keep in sync.
 */
export const spacingBase = "4px";

/** Corner radii. */
export const radius = {
  sm: "8px",
  md: "10px",
  lg: "12px",
  xl: "14px",
  "2xl": "22px",
} as const;

/** Surface drawing. The weight of the line a panel is ruled with. */
export const surface = {
  border: "1px",
} as const;

/**
 * Motion durations. Four steps that read as different from each other; the
 * supplied spec's 220/240 and 560/620/750 were indistinguishable neighbours.
 */
export const duration = {
  instant: "140ms",
  fast: "220ms",
  normal: "340ms",
  slow: "560ms",
} as const;

/**
 * Tailwind's breakpoints, for script. CSS reads them from Tailwind itself —
 * `@media (width >= theme(--breakpoint-lg))` resolves at build — but script
 * cannot: an image's `sizes` is rendered on the server, and matchMedia wants
 * a string. So the ones script uses are mirrored here, and check:tokens fails
 * the build if they stop matching Tailwind's.
 *
 * In rem, like every breakpoint on the site (see globals.css): a reader with a
 * larger default font reaches each one later, and a `sizes` or a matchMedia
 * written in px would describe a layout the page is no longer in.
 */
export const breakpoints = {
  /** The rail appears, and the work cards sit two to a row. */
  lg: "64rem",
  /** A case-study hero sets its shot beside the title. */
  xl: "80rem",
} as const;

/**
 * Media conditions built from them. `stacked` is everything below lg, where
 * the rail gives way to the bar and its menu and the work cards stack: the
 * phone profile card, and the screenshot pans that play on their own.
 */
export const media = {
  stacked: `(width < ${breakpoints.lg})`,
  lg: `(width >= ${breakpoints.lg})`,
  xl: `(width >= ${breakpoints.xl})`,
} as const;

/**
 * Dark theme overrides. Mirrors the [data-theme="dark"] block in globals.css.
 * The monochrome inverts; the accent lifts, because the light theme's orange
 * reads dim on the dark canvas.
 */
export const darkColors: Record<ColorToken, string> = {
  surface: "oklch(0.145 0 0)",
  raised: "oklch(0.145 0 0)",
  overlay: "oklch(0.195 0 0)",
  rail: "oklch(0.145 0 0)",
  railLine: "oklch(0.38 0 0)",
  railInk: "oklch(0.975 0 0)",
  railMuted: "oklch(0.72 0 0)",
  fg: "oklch(0.975 0 0)",
  muted: "oklch(0.72 0 0)",
  faint: "oklch(0.665 0 0)",
  line: "oklch(0.36 0 0)",
  lineStrong: "oklch(0.975 0 0)",
  accent: "oklch(0.75 0.15 52)",
  accentHover: "oklch(0.975 0 0)",
  accentActive: "oklch(0.975 0 0)",
  accentFg: "oklch(0.145 0 0)",
  pass: "oklch(0.72 0 0)",
  signal: "oklch(0.975 0 0)",
};

export type ColorToken = keyof typeof colors;
