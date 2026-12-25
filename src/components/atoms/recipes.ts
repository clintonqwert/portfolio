/**
 * Class recipes: runs of utilities that several components share, named once
 * so they cannot drift apart. A recipe is a string, not a component, so the
 * element keeps its own semantics (a link, a button) and its own layout.
 */

/** The site's standard transition timing, for colour and outline changes. */
export const EASE = "duration-[var(--duration-fast)] ease-[var(--ease-out-quart)]";

/** The small-capitals label inside a ring control: the bar's Menu and Close. */
export const CONTROL_LABEL = "font-display text-xs font-medium uppercase leading-4 tracking-[0.08em]";
