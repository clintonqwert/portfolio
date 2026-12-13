import { cn } from "@/lib/utils";

/**
 * The interface's stroke icons, drawn once on a 24px grid and square-cornered
 * like the rest of the site (after Lucide, ISC). Decorative by default: the
 * control that holds one carries the accessible name.
 */
const PATHS = {
  mail: (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" />
      <path d="m2.5 6.5 9.5 6.5 9.5-6.5" />
    </>
  ),
  github: (
    <>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </>
  ),
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  pin: (
    <>
      <path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </>
  ),
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  menu: <path d="M3 6h18M3 12h18M3 18h18" />,
  close: <path d="M5 5l14 14M19 5 5 19" />,
} as const;

/**
 * Filled marks, each on its own viewBox: the media controls' play and pause
 * glyphs, and the brand marks. The DP mark is DriftPilot's, from the
 * driftpilot-site repository's icon.svg (the owner's studio), cropped to
 * the mark.
 */
const MARKS = {
  play: { viewBox: "0 0 10 10", d: "M2.5 1v8l6.5-4z" },
  pause: { viewBox: "0 0 10 10", d: "M2 1h2v8H2zM6 1h2v8H6z" },
  driftpilot: {
    viewBox: "5 20.5 55 22.5",
    d: "M6.12 22.52q-.18.12.38.96a8 8 0 0 0 5.12 3.15c1.18.2.4.2 10.7.2 9.66 0 9.4 0 9.92.13q2.06.52 2.07 2.7a5 5 0 0 1-1.4 3.31 5.6 5.6 0 0 1-3.53 1.62c-.45.07-4.24.09-4.35.03s-.07-.15.13-.84L26.22 30l.54-1.91q0-.03-.06-.1l-.06-.06h-1.32c-.72 0-1.44.01-1.62.04a2.7 2.7 0 0 0-2.36 1.74 58 58 0 0 0-.77 2.7l-.42 1.5-.3 1.15c-.5 1.87-.73 2.71-1.13 4.14-.21.72-.4 1.48-.44 1.65q-.1.42.27-.04a6.5 6.5 0 0 1 3.86-1.9c.22-.04.64-.05 3.53-.06 1.81-.01 3.33-.04 3.39-.05l.5-.05c3.4-.33 6.49-2.15 8.11-4.75a9 9 0 0 0 1.47-4.88c0-1.19-.18-1.96-.67-2.91-1.08-2.04-2.95-3.2-5.9-3.64l-.46-.08h-13.1c-11.87-.02-13.1-.02-13.15.02m30.61 0q-.05 0-.06.05c0 .04.05.07.55.38A7 7 0 0 1 40 26.18c.1.25.13.3.2.37.08.04.4.04 5.73.06h5.63l.2.06q1.13.31 1.04 1.45-.1 1.45-1.66 1.87l-.23.06-5.08.02a77 77 0 0 0-5.14.05c-.06.05-.11.16-.25.62l-1.04 3.5-.79 2.73-1.11 3.97c-.15.5-.14.52.18.54.3.03 1.48 0 1.76-.04a4.6 4.6 0 0 0 3.54-2.56c.21-.47.36-.92.8-2.56.55-2.09.52-1.96.6-2.04l.06-.06 3.03-.02c3.2 0 3.2 0 4.03-.13a8.5 8.5 0 0 0 3.7-1.5 6.5 6.5 0 0 0 2.54-3.78c.38-1.63.14-3.14-.66-4.16-.87-1.11-2.87-1.97-4.94-2.12-.41-.04-15.33-.04-15.4 0",
  },
} as const;

export type IconName = keyof typeof PATHS | keyof typeof MARKS;

/** One icon by name: a stroke icon, or a filled brand mark in its own proportions. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  if (name in MARKS) {
    const mark = MARKS[name as keyof typeof MARKS];
    return (
      <svg
        aria-hidden="true"
        viewBox={mark.viewBox}
        fill="currentColor"
        className={cn("h-[10px] w-6 shrink-0", className)}
      >
        <path fillRule="evenodd" d={mark.d} />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-[18px] shrink-0", className)}
    >
      {PATHS[name as keyof typeof PATHS]}
    </svg>
  );
}
