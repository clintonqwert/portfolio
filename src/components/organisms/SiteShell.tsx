import { SiteRail } from "@/components/organisms/SiteRail";
import type { NavEntry, ProfileSummary } from "@/types/content";

/**
 * What every page sits in: the skip link, the rail, and the scrolling <main>.
 * The body itself carries .site-shell, since the layout owns that element.
 */
export function SiteShell({
  links,
  profile,
  children,
}: {
  links: NavEntry[];
  profile: ProfileSummary;
  children: React.ReactNode;
}) {
  return (
    <>
      <a href="#main" className="site-shell__skip">
        Skip to content
      </a>

      <SiteRail links={links} profile={profile} />

      {/* The rail's own border frames the left edge; this is its mirror on the
          right, so the whole >=1024px viewport reads as one ruled page. Below
          that the rail itself is hidden, so this hides too. */}
      <div aria-hidden="true" className="site-shell__frame-line" />

      <div className="site-shell__content">
        <main id="main" className="site-shell__main">
          {/* The first 64px of the page, with no height of its own (the
              negative margin cancels it): the scroll cue leaves once this
              has left the screen, so "scrolling has started" means the same
              64px on every page, whatever sits above the hero. */}
          <span id="scroll-sentinel" aria-hidden="true" className="site-shell__sentinel" />
          {children}
        </main>
      </div>
    </>
  );
}
