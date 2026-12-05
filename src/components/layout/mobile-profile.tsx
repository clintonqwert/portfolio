import Image from "next/image";

import { Availability, ContactLinks } from "@/components/layout/profile-details";
import { ResumeButton } from "@/components/layout/resume-button";
import { LOCATION, PORTRAIT, RESUME, ROLE_TITLE } from "@/lib/content/profile";

/**
 * The rail's profile, for a phone or tablet: the top of the overview below lg.
 *
 * Centred, as design systems set a profile header at compact width (SAP
 * Fiori's iOS and Android profile headers centre their content on a narrow
 * screen): one column, read top to bottom, rather than a portrait and a text
 * block side by side that never quite shared a line. It runs in the page's
 * own gutter (.sheet), so its edges are the headline's.
 *
 * It leads with the portrait, then the role and where, whether this person
 * is open to work, how to check them, and the résumé in the accent, under
 * the links, in thumb reach. The name is not repeated: the bar right above
 * says it (owner, 2026-12-05). The overview's own résumé button gives way to
 * this one below lg, so the page offers it once.
 *
 * It shares its parts with the rail (profile-details, ResumeButton), so the
 * two can never list different links. The overview only: on a case study
 * the reader has already chosen to read, and the bar's menu carries the rest.
 */
export function MobileProfile() {
  return (
    <section aria-label="Profile" className="sheet pt-8 lg:hidden">
      <div className="flex flex-col items-center border-b border-line pb-7 text-center">
        <Image
          src={PORTRAIT.src}
          alt={PORTRAIT.alt}
          width={224}
          height={224}
          sizes="112px"
          // Lazy on purpose: on a desktop this card is display:none, and a
          // lazy image that is never shown is never fetched. On a phone it
          // is at the top of the page, so it loads at once anyway.
          className="size-28 bg-sunk object-cover object-top shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
        />
        <p className="mt-4 font-display text-sm font-semibold uppercase leading-snug tracking-[0.06em] text-ink">
          {ROLE_TITLE}
        </p>
        <p className="mt-1 meta text-muted">{LOCATION}</p>

        <Availability className="mt-4 max-w-[36ch] text-left" />
        <div className="mt-1">
          <ContactLinks layout="row" />
        </div>

        <ResumeButton href={RESUME.href} className="mt-3 w-full max-w-sm py-3 text-sm" />
      </div>
    </section>
  );
}
