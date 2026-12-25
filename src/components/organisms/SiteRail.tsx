import Image from "next/image";

import { MobileMenu } from "@/components/organisms/MobileMenu";
import { ProfileCard } from "@/components/molecules/ProfileCard";
import { Availability } from "@/components/molecules/Availability";
import { ContactLinks } from "@/components/molecules/ContactLinks";
import { Location } from "@/components/atoms/Location";
import { RailNav } from "@/components/organisms/RailNav";
import { ResumeButton } from "@/components/atoms/ResumeButton";
import { ThemeToggle } from "@/components/atoms/ThemeToggle";
import { Wordmark } from "@/components/molecules/Wordmark";

import type { NavEntry, ProfileSummary } from "@/types/content";

/**
 * The navigation rail. Fixed full-height chrome at ≥1024px; below that, a
 * bar with the current page and a Menu that opens the same list as a sheet.
 * Each is the page's <header> at its widths, so screen reader users can jump
 * to the profile and the contact links; the other is not displayed.
 *
 * Server component: these are anchors, so nothing here needs the browser. The
 * client parts are RailNav, which reads the pathname to mark the page you
 * are on, and MobileMenu, which opens and closes the phone's sheet.
 */
export function SiteRail({ links, profile }: { links: NavEntry[]; profile: ProfileSummary }) {
  return (
    <>
      {/* ── desktop rail ───────────────────────────────────────────────── */}
      <header className="site-rail">
        <div>
          {/* The logo and the name, at the head of the rail, go home. */}
          <Wordmark name={profile.name} size="rail" className="mb-4" />
          <ProfileCard profile={profile} />

          <nav aria-label="Sections" className="site-rail__nav">
            <RailNav links={links} variant="rail" />
          </nav>
        </div>

        <div className="site-rail__footer">
          <Availability availability={profile.availability} />

          <ResumeButton href={profile.resumeHref} className="mt-3" />

          <ContactLinks links={profile.contacts} className="mt-2" />
        </div>
      </header>

      {/* ── mobile bar ─────────────────────────────────────────────────── */}
      <header className="site-rail__bar">
        <MobileMenu
          links={links}
          name={profile.name}
          profile={<SheetProfile profile={profile} />}
          footer={
            <>
              <Availability availability={profile.availability} />
              <ResumeButton href={profile.resumeHref} size="touch" className="mt-3" />
              <ContactLinks links={profile.contacts} className="mt-2" />
            </>
          }
        />
      </header>
    </>
  );
}

/**
 * The profile at the top of the phone's sheet: the portrait, the role and
 * where (a pin and the region), and the theme toggle on the right. The name
 * is not repeated: the sheet's bar, right above, already says it.
 */
function SheetProfile({ profile }: { profile: ProfileSummary }) {
  return (
    <div className="sheet site-rail__sheet-profile">
      <Image
        src={profile.portrait.src}
        alt={profile.portrait.alt}
        width={144}
        height={144}
        sizes="72px"
        // Lazy: the sheet is closed until Menu is tapped, so a reader who
        // never opens it never fetches the portrait.
        className="portrait site-rail__sheet-portrait"
      />
      <div className="site-rail__sheet-text">
        <p className="role-label site-rail__sheet-role">
          {profile.role}
        </p>
        <Location area={profile.area} className="mt-1.5" />
      </div>
      <ThemeToggle className="shrink-0 self-start" />
    </div>
  );
}
