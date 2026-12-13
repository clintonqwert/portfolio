import { Icon, type IconName } from "@/components/atoms/Icons";
import { RING_CONTROL } from "@/components/atoms/recipes";
import { cn } from "@/lib/utils";
import type { ContactLink } from "@/types/content";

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
 * studio's DP mark, centred under the résumé wherever they are (owner,
 * 2026-12-05). Four of them are 184px, which fits the rail's 204px column
 * in one row. Each is named by its label and full address (Label in
 * Name), and hovering shows the address. 40px clears the 24px WCAG 2.2
 * target floor and sits in Apple's and Material's touch range.
 *
 * The desktop rail, the phone menu and the overview's phone profile all pass
 * the links of the same ProfileSummary, so they can never list different ones.
 */
export function ContactLinks({ links, className }: { links: ContactLink[]; className?: string }) {
  return (
    <ul className={cn("flex flex-wrap items-center justify-center gap-2", className)}>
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
