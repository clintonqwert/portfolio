import Image from "next/image";

import { Availability, ContactLinks } from "@/components/layout/profile-details";
import { ResumeButton } from "@/components/layout/resume-button";
import { LOCATION, PORTRAIT, RESUME } from "@/lib/content/profile";

/**
 * The rail's profile, for a phone or tablet: it opens the overview's hero
 * below lg, and the skills strip under it is its rule.
 *
 * Centred on a phone, as design systems set a profile header at compact
 * width (SAP Fiori's iOS and Android profile headers centre their content on
 * a narrow screen): one column, read top to bottom. On a tablet, which is
 * not compact, the portrait sits beside the rest, left-aligned, which also
 * leaves the hero room to fit its screen above the scroll cue.
 *
 * It says who and how to reach them, and leaves "what" to the headline right
 * under it. The name is in the bar above, and the role title is the hero's
 * headline, so the card repeats neither (owner, 2026-12-05). What is left is
 * the portrait, where, whether this person is open to work, the links as
 * buttons, and the résumé in the accent, in thumb reach. The overview's own
 * résumé button gives way to this one below lg, so the page offers it once.
 *
 * It shares its parts with the rail (profile-details, ResumeButton), so the
 * two can never list different links.
 */
export function MobileProfile() {
  return (
    <section
      aria-label="Profile"
      className="flex flex-col items-center text-center md:flex-row md:gap-6 md:text-left"
    >
      <Image
        src={PORTRAIT.src}
        alt={PORTRAIT.alt}
        width={224}
        height={224}
        sizes="112px"
        // Lazy on purpose: on a desktop this card is display:none, and a
        // lazy image that is never shown is never fetched. On a phone it
        // is at the top of the page, so it loads at once anyway.
        className="size-28 shrink-0 bg-sunk object-cover object-top shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
      />
      <div className="flex w-full flex-col items-center md:w-auto md:flex-1 md:items-start">
        <p className="mt-3 meta text-muted md:mt-0">{LOCATION}</p>

        <Availability className="mt-4 max-w-[36ch] text-left md:mt-2" />

        <div className="mt-5 flex w-full flex-col items-center gap-3 md:mt-4 md:flex-row md:items-stretch">
          <ContactLinks layout="icons" />
          <ResumeButton href={RESUME.href} className="w-full max-w-sm py-3 text-sm md:w-48 md:py-2.5" />
        </div>
      </div>
    </section>
  );
}
