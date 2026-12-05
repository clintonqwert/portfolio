import { cn } from "@/lib/utils";
import { AVAILABILITY, CONTACT, CONTACT_HREF } from "@/lib/content/profile";

/**
 * The two parts of the profile a reader acts on — whether this person is open
 * to work, and how to check and reach them — shared by the desktop rail and
 * the phone profile card, so the two can never list different links.
 */

/**
 * Availability, stated rather than buried. The dot is the accent with a slow
 * glow (.status-dot), the one live signal in the chrome: open to work, now.
 * Under reduced motion it keeps the halo and drops the pulse.
 */
export function Availability({ className }: { className?: string }) {
  return (
    <p className={cn("flex items-center gap-2.5 meta text-rail-ink", className)}>
      <span aria-hidden="true" className="status-dot" />
      {AVAILABILITY}
    </p>
  );
}

/** [href, full address, short label for the rail's grid]. */
const LINKS = [
  [CONTACT_HREF.email, CONTACT.email, "Email"],
  [CONTACT_HREF.github, CONTACT.github, "GitHub"],
  [CONTACT_HREF.linkedin, CONTACT.linkedin, "LinkedIn"],
  [CONTACT_HREF.studio, CONTACT.studio, CONTACT.studio],
] as const;

/**
 * The site's argument is that every claim is checkable, and these are how a
 * reader checks — they were once only in JSON-LD, which is to say invisible to
 * the human being asked to verify.
 *
 * `grid` is the rail's: short labels two to a row, which took the rail's
 * four full addresses (four rows) down to two and helped it fit a 768px
 * window without scrolling (2026-10-31). Each link's name starts with its
 * label and carries the full address (Label in Name), and hovering shows it.
 * `wrap` flows the full addresses across a phone's width. `row` is the
 * phone profile's: the same short labels in one centred line.
 *
 * py-2 is a floor, not a rhythm choice, in both: it keeps each link above the
 * 24px WCAG 2.2 target-size minimum at this type size. A spacing sweep once
 * took it to py-1 — 23.3px — and only Lighthouse caught it.
 */
export function ContactLinks({ layout }: { layout: "grid" | "wrap" | "row" | "icons" }) {
  if (layout === "icons") return <ContactIcons />;
  const shortLabels = layout !== "wrap";
  return (
    <ul
      className={cn(
        "font-mono text-3xs",
        layout === "grid"
          ? "grid grid-cols-2 gap-x-3"
          : layout === "row"
            ? "flex flex-wrap justify-center gap-x-5"
            : "flex flex-wrap gap-x-5",
      )}
    >
      {LINKS.map(([href, address, short]) => (
        <li key={href} className="min-w-0">
          <a
            href={href}
            aria-label={shortLabels && short !== address ? `${short} ${address}` : undefined}
            title={shortLabels ? address : undefined}
            className="block truncate py-2 text-rail-muted no-underline transition-colors duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:text-accent"
          >
            {shortLabels ? short : address}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The marks for the icon row, keyed by the short label. Stroke icons on a
 * 24px grid, square-cornered like the rest of the site (after Lucide, ISC). */
const ICONS: Record<string, React.ReactNode> = {
  Email: (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" />
      <path d="m2.5 6.5 9.5 6.5 9.5-6.5" />
    </>
  ),
  GitHub: (
    <>
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </>
  ),
  LinkedIn: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
};

const BOX =
  "flex h-10 items-center justify-center text-rail-ink no-underline shadow-[inset_0_0_0_1px_var(--color-rail-line)] transition-[color,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:text-accent hover:shadow-[inset_0_0_0_1px_var(--color-accent)]";

/**
 * The phone profile's links: email, GitHub and LinkedIn as 40px icon
 * buttons, and the studio as a labelled button beside them. As bare text in a
 * row they read as captions, not links (owner, 2026-12-05). A ring is what
 * every other control in the chrome wears, so these look pressable the same
 * way. Each is named by its full address, which also shows on hover.
 * 40px clears the 24px target floor and sits in Apple's and Material's
 * touch range.
 */
function ContactIcons() {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
      {LINKS.map(([href, address, short]) => {
        const icon = ICONS[short];
        return (
          <li key={href}>
            <a
              href={href}
              aria-label={icon ? `${short} ${address}` : undefined}
              title={address}
              className={cn(BOX, icon ? "w-10" : "gap-1.5 px-3 font-display text-xs font-medium uppercase tracking-[0.06em]")}
            >
              {icon ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-[18px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {icon}
                </svg>
              ) : (
                <>
                  {short}
                  <span aria-hidden="true">↗</span>
                </>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
