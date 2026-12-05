import { Icon, type IconName } from "@/components/ui/icons";
import { RING_CONTROL } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";
import type { ContactLink, ProfileSummary } from "@/types/content";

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
 * Availability as a status and what it covers. The status is a small ringed
 * label with the glowing accent dot (.status-dot), short enough never to
 * wrap, so the dot always sits beside its word; the roles are the line under
 * it and wrap freely. A dot beside a two-line sentence had to pick a line to
 * sit on, and it looked lost on either (owner, 2026-12-05).
 *
 * `align` centres both lines in the phone profile; elsewhere they sit flush
 * left with the rest of the rail.
 */
export function Availability({
  availability,
  align = "start",
  className,
}: {
  availability: ProfileSummary["availability"];
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", align === "center" ? "items-center text-center" : "items-start", className)}>
      <p className="inline-flex items-center gap-2 px-2 py-1 font-display text-3xs font-semibold uppercase leading-none tracking-[0.1em] text-rail-ink shadow-[inset_0_0_0_1px_var(--color-rail-line)]">
        <span aria-hidden="true" className="status-dot" />
        {availability.status}
      </p>
      <p className="text-pretty meta text-rail-muted">{availability.roles}</p>
    </div>
  );
}

const ICON: Record<ContactLink["kind"], IconName> = {
  email: "mail",
  github: "github",
  linkedin: "linkedin",
  studio: "driftpilot",
};

/**
 * The site's argument is that every claim is checkable, and these are how a
 * reader checks. They were once only in JSON-LD, invisible to the person being
 * asked to verify.
 *
 * One row of 40px icon buttons, the same in the rail, the phone menu and the
 * phone profile (owner, 2026-12-05): email, GitHub, LinkedIn, and the
 * studio's DP mark. Four of them are 184px, which fits the rail's 204px
 * column in one row. Each is named by its label and full address (Label in
 * Name), and hovering shows the address. 40px clears the 24px WCAG 2.2
 * target floor and sits in Apple's and Material's touch range.
 */
export function ContactLinks({
  links,
  align = "start",
  className,
}: {
  links: ContactLink[];
  /** Centred in the phone profile, flush left elsewhere. */
  align?: "center" | "start";
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center gap-2",
        align === "center" ? "justify-center" : "justify-start",
        className,
      )}
    >
      {links.map(({ kind, href, address, label }) => (
        <li key={href}>
          <a
            href={href}
            aria-label={`${label} ${address}`}
            title={address}
            className={cn(
              RING_CONTROL,
              "size-10 no-underline hover:text-accent hover:shadow-[inset_0_0_0_1px_var(--color-accent)]",
            )}
          >
            <Icon name={ICON[kind]} />
          </a>
        </li>
      ))}
    </ul>
  );
}
