import Image from "next/image";

import { MobileMenu } from "@/components/layout/mobile-menu";
import { ProfileCard } from "@/components/layout/profile-card";
import { Availability, ContactLinks } from "@/components/layout/profile-details";
import { RailNav } from "@/components/layout/rail-nav";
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

          <a
            href={RESUME.href}
            download
            className="chip flex items-center justify-between gap-2 px-3 py-2 font-display text-xs font-semibold uppercase tracking-[0.08em] no-underline outline-offset-2 transition-opacity duration-[var(--duration-fast)] ease-[var(--ease-out-quart)] hover:opacity-80"
          >
            Résumé
            <span aria-hidden="true">↓</span>
          </a>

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
              <div className="flex items-stretch gap-2">
                <a
                  href={RESUME.href}
                  download
                  className="chip flex flex-1 items-center justify-between gap-2 px-3 py-3 font-display text-sm font-semibold uppercase tracking-[0.08em] no-underline outline-offset-2"
                >
                  Résumé
                  <span aria-hidden="true">↓</span>
                </a>
                <ThemeToggle />
              </div>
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

/** The profile at the top of the phone's sheet: the portrait beside the name. */
function SheetProfile() {
  return (
    <div className="flex items-center gap-4 px-4 pt-5">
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
      <div className="min-w-0">
        <p className="font-display text-base font-semibold uppercase leading-tight tracking-[0.02em] text-rail-ink">
          {NAME}
          <span aria-hidden="true">.</span>
        </p>
        <p className="mt-1 font-display text-3xs uppercase leading-snug tracking-[0.08em] text-rail-muted">
          {ROLE_TITLE}
        </p>
        <p className="mt-1 meta text-rail-muted">{LOCATION_SHORT}</p>
      </div>
    </div>
  );
}
