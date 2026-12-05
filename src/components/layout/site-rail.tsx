import Image from "next/image";

import { MobileMenu } from "@/components/layout/mobile-menu";
import { ProfileCard } from "@/components/layout/profile-card";
import { Availability, ContactLinks } from "@/components/layout/profile-details";
import { RailNav } from "@/components/layout/rail-nav";
import { ResumeButton } from "@/components/layout/resume-button";
import { ThemeToggle } from "@/components/layout/theme-toggle";

import type { NavEntry } from "@/lib/content/navigation";
import { LOCATION_SHORT, NAME, PORTRAIT, RESUME, ROLE_TITLE } from "@/lib/content/profile";

/**
 * The navigation rail. Fixed full-height chrome at ≥1024px; below that, a
 * bar with the current page and a Menu that opens the same list as a sheet.
 *
 * Server component: these are anchors, so nothing here needs the browser. The
 * client parts are RailNav, which reads the pathname to mark the page you
 * are on, and MobileMenu, which opens and closes the phone's sheet.
 */
export function SiteRail({ links }: { links: NavEntry[] }) {
  return (
    <>
      {/* ── desktop rail ───────────────────────────────────────────────── */}
      <div /* overflow-y-auto is the guarantee, not the polish. The rail is
          position:fixed, so anything past the fold cannot be scrolled to —
          at a 700px viewport that silently hid two of the five contact
          links, and at 660px three of them. The portrait steps below cut
          how often a scrollbar appears; this is what makes it impossible
          to lose the links at any height. */
        className="rail fixed inset-y-0 left-0 z-[var(--z-rail)] hidden w-[236px] min-h-0 flex-col justify-between overflow-y-auto border-r border-rail-line bg-rail px-4 py-4 lg:flex">
        <div>
          <ProfileCard />

          <nav aria-label="Sections" className="mt-4 border-t border-rail-line pt-3">
            <RailNav links={links} variant="rail" />
          </nav>
        </div>

        <div className="border-t border-rail-line pt-3">
          <Availability className="mb-3" />

          <ResumeButton href={RESUME.href} />

          <div className="mt-2">
            <ContactLinks layout="grid" />
          </div>
        </div>
      </div>

      {/* ── mobile bar ─────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-[var(--z-rail)] border-b border-rail-line bg-rail lg:hidden">
        <MobileMenu
          links={links}
          name={NAME}
          profile={<SheetProfile />}
          footer={
            <>
              <Availability className="mb-3" />
              <ResumeButton href={RESUME.href} className="py-3 text-sm" />
              <div className="mt-2">
                <ContactLinks layout="grid" />
              </div>
            </>
          }
        />
      </header>
    </>
  );
}

/**
 * The profile at the top of the phone's sheet: the portrait, the role and
 * where, and the theme toggle on the right, icon only. The name is not
 * repeated: the sheet's bar, right above, already says it.
 */
function SheetProfile() {
  return (
    <div className="sheet flex items-center gap-4 pt-5">
      <Image
        src={PORTRAIT.src}
        alt={PORTRAIT.alt}
        width={144}
        height={144}
        sizes="72px"
        // Lazy: the sheet is closed until Menu is tapped, so a reader who
        // never opens it never fetches the portrait.
        className="size-[72px] shrink-0 bg-sunk object-cover object-top shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
      />
      <div className="min-w-0 flex-1">
        <p className="font-display text-xs font-semibold uppercase leading-snug tracking-[0.06em] text-rail-ink">
          {ROLE_TITLE}
        </p>
        <p className="mt-1 meta text-rail-muted">{LOCATION_SHORT}</p>
      </div>
      <ThemeToggle iconOnly className="shrink-0 self-start" />
    </div>
  );
}
