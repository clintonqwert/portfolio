import Image from "next/image";

import { Availability } from "@/components/molecules/Availability";
import { ContactLinks } from "@/components/molecules/ContactLinks";
import { ResumeButton } from "@/components/atoms/ResumeButton";
import type { ProfileSummary } from "@/types/content";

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
 * The portrait, then the role title under it, as the rail has it; the
 * headline below says what the work is, so the two no longer repeat
 * (owner, 2026-12-05). The name is in the bar above. Then where, whether this
 * person is open to work, the links as buttons, and the résumé in the
 * accent, in thumb reach. The overview's own résumé button gives way to this
 * one below lg, so the page offers it once.
 *
 * It shares its parts with the rail (Availability, ContactLinks,
 * ResumeButton), so the two can never list different links.
 */
export function MobileProfile({ profile }: { profile: ProfileSummary }) {
  return (
    <section
      aria-label="Profile"
      className="flex flex-col items-center text-center md:flex-row md:items-start md:gap-6 md:text-left"
    >
      <Image
        src={profile.portrait.src}
        alt={profile.portrait.alt}
        width={224}
        height={224}
        sizes="112px"
        // Lazy on purpose: on a desktop this card is display:none, and a
        // lazy image that is never shown is never fetched. On a phone it
        // is at the top of the page, so it loads at once anyway.
        className="size-28 shrink-0 bg-overlay object-cover object-top shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
      />
      <div className="flex w-full flex-col items-center md:w-auto md:flex-1 md:items-start">
        <p className="mt-4 font-display text-sm font-semibold uppercase leading-snug tracking-[0.06em] text-fg md:mt-0">
          {profile.role}
        </p>

        <Availability
          availability={profile.availability}
          area={profile.area}
          align="center"
          className="mt-3 md:mt-2.5 md:items-start md:text-left"
        />

        {/* The links, and the résumé under them at exactly their width:
            w-fit sizes the column to the row of icons, and the button
            stretches to it (owner, 2026-12-05). */}
        <div className="mt-5 flex w-fit flex-col items-stretch gap-2 md:mt-4">
          <ContactLinks links={profile.contacts} />
          <ResumeButton href={profile.resumeHref} size="touch" />
        </div>
      </div>
    </section>
  );
}
