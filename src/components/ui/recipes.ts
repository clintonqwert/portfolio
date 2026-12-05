/**
 * Class recipes: runs of utilities that several components share, named once
 * so they cannot drift apart. A recipe is a string, not a component, so the
 * element keeps its own semantics (a link, a button) and its own layout.
 */

/** The site's standard transition timing, for colour and outline changes. */
export const EASE = "duration-[var(--duration-fast)] ease-[var(--ease-out-quart)]";

/**
 * A control in the chrome drawn with a hairline: the theme toggle, the phone
 * bar's Menu and Close, and the contact icon buttons. The ring firms to ink
 * under the pointer. Rail tokens, because these live in the rail, its bar and
 * its sheet, and the overview's profile, which shares the rail's palette.
 */
export const RING_CONTROL = `inline-flex cursor-pointer items-center justify-center text-rail-ink shadow-[inset_0_0_0_1px_var(--color-rail-line)] transition-[color,box-shadow] hover:shadow-[inset_0_0_0_1px_var(--color-rail-ink)] ${EASE}`;

/** The small-capitals label inside a ring control: Menu, Close, the studio link. */
export const CONTROL_LABEL = "font-display text-xs font-medium uppercase leading-4 tracking-[0.08em]";
