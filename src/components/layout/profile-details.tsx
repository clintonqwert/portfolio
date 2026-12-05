import { Icon, type IconName } from "@/components/ui/icons";
import { CONTROL_LABEL, EASE, RING_CONTROL } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import type { ContactLink } from "@/types/content";

/**
 * The parts of the profile a reader acts on: where this person is, whether
 * they are open to work, and how to check and reach them. Shared by the
 * desktop rail, the phone menu and the overview's phone profile, which all
 * pass the same ProfileSummary, so they can never disagree.
 */

/** Where, as a region beside a pin (owner, 2026-12-05). */
export function Location({ area, className }: { area: string; className?: string }) {
  return (
    <p className={cn("flex items-center gap-1.5 meta text-rail-muted", className)}>
      <Icon name="pin" className="size-3.5" />
      {area}
    </p>
  );
}

/**
 * Availability, stated rather than buried. The dot is the accent with a
 * glow (.status-dot), the one live signal in the chrome: open to work, now.
 * text-pretty keeps it on one line where it fits and balances the break
 * where it does not.
 */
export function Availability({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2.5 text-pretty meta text-rail-ink", className)}>
      <span aria-hidden="true" className="status-dot" />
      {text}
    </p>
  );
}

const ICON: Record<ContactLink["kind"], IconName | null> = {
  email: "mail",
  github: "github",
  linkedin: "linkedin",
  site: null,
};

/**
 * The site's argument is that every claim is checkable, and these are how a
 * reader checks. They were once only in JSON-LD, invisible to the person being
 * asked to verify.
 *
 * `grid` is the desktop rail's: short labels two to a row, so four links take
 * two rows and the rail fits a 768px window without scrolling. py-2 is a
 * floor, not a rhythm choice: it keeps each link over the 24px WCAG 2.2
 * target minimum at this type size (py-1 once measured 23.3px).
 *
 * `icons` is the phone's, in the profile and the menu: email, GitHub and
 * LinkedIn as 40px icon buttons and the studio as a labelled one beside them.
 * As bare text in a row they read as captions, not links (owner, 2026-12-05).
 * The ring is what every control in the chrome wears.
 *
 * Either way, each link is named by its short label and full address (Label
 * in Name), and hovering shows the address.
 */
export function ContactLinks({
  links,
  layout,
  align = "start",
  className,
}: {
  links: ContactLink[];
  layout: "grid" | "icons";
  /** Icons only: centred in the phone profile, flush left in the menu. */
  align?: "center" | "start";
  className?: string;
}) {
  const icons = layout === "icons";
  return (
    <ul
      className={cn(
        icons
          ? cn("flex flex-wrap items-center gap-2", align === "center" ? "justify-center" : "justify-start")
          : "grid grid-cols-2 gap-x-3 font-mono text-3xs",
        className,
      )}
    >
      {links.map(({ kind, href, address, label }) => {
        const icon = ICON[kind];
        return (
          <li key={href} className="min-w-0">
            <a
              href={href}
              aria-label={label !== address ? `${label} ${address}` : undefined}
              title={address}
              className={
                icons
                  ? cn(
                      RING_CONTROL,
                      "h-10 no-underline hover:text-accent hover:shadow-[inset_0_0_0_1px_var(--color-accent)]",
                      icon ? "w-10" : cn("gap-1.5 px-3", CONTROL_LABEL),
                    )
                  : cn("block truncate py-2 text-rail-muted no-underline transition-colors hover:text-accent", EASE)
              }
            >
              {icons && icon ? (
                <Icon name={icon} />
              ) : icons ? (
                <>
                  {label}
                  <span aria-hidden="true">↗</span>
                </>
              ) : (
                label
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
