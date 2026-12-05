import Image from "next/image";

import { Location } from "@/components/layout/profile-details";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { ProfileSummary } from "@/types/content";

/**
 * Profile block at the top of the rail.
 *
 * The portrait leads at the rail's own width rather than sitting beside the
 * name as a 72px avatar. In a monochrome interface the photograph is the only
 * colour on the page, which is the whole premise of the palette — showing it at
 * thumbnail size wastes the one element carrying any warmth, and left the rail
 * with 210px of dead space beneath the nav.
 *
 * It fills the rail's width, and its height steps with the viewport's
 * (.portrait): square on a tall screen, a landscape crop held on the face on
 * a short one, where the rail has less slack.
 *
 * The toggle moves onto the name row. It is chrome, and it should not be
 * competing with a face for the top-left corner.
 */
export function ProfileCard({ profile }: { profile: ProfileSummary }) {
  return (
    <div>
      <Image
        src={profile.portrait.src}
        alt={profile.portrait.alt}
        width={208}
        height={208}
        // Not `priority`: that preloads it, and below lg the rail is hidden,
        // so phones fetched a portrait they never show (Lighthouse,
        // offscreen-images). Lazy and hidden means never fetched; on a desktop
        // it is in view at load and arrives at once.
        fetchPriority="high"
        className="portrait shrink-0 bg-sunk object-cover object-[50%_12%] shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
      />

      <div className="mt-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display text-base font-semibold uppercase leading-[1.15] tracking-[0.02em] text-rail-ink">
            {profile.name}
            <span aria-hidden="true">.</span>
          </p>
          <p className="mt-1 font-display text-3xs uppercase leading-snug tracking-[0.08em] text-rail-muted">
            {profile.role}
          </p>
          <Location area={profile.area} className="mt-0.5" />
        </div>
        <ThemeToggle className="shrink-0" />
      </div>
    </div>
  );
}
