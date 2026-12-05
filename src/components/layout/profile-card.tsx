import Image from "next/image";

import { Location } from "@/components/layout/profile-details";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type { ProfileSummary } from "@/types/content";

/**
 * Profile block at the top of the rail: the portrait, the name, the role and
 * where.
 *
 * The portrait is always square, so the whole face shows in every window,
 * and the theme toggle sits directly under it (owner, 2026-12-05). On a tall
 * screen the portrait is the rail's full width, with the name under it and
 * the toggle beside the name; on a shorter one it is a 64px square with the
 * toggle under it and the name beside both. .profile-card in globals.css
 * holds the two arrangements and where they switch; the markup is the same.
 */
export function ProfileCard({ profile }: { profile: ProfileSummary }) {
  return (
    <div className="profile-card">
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
        className="portrait bg-sunk object-cover object-top shadow-[inset_0_0_0_1px_var(--color-rail-line)]"
      />

      <div className="profile-card-text min-w-0">
        <p className="font-display text-base font-semibold uppercase leading-[1.15] tracking-[0.02em] text-rail-ink">
          {profile.name}
          <span aria-hidden="true">.</span>
        </p>
        <p className="mt-1 font-display text-3xs uppercase leading-snug tracking-[0.08em] text-rail-muted">
          {profile.role}
        </p>
        <Location area={profile.area} className="mt-0.5" />
      </div>

      <ThemeToggle className="profile-card-toggle" />
    </div>
  );
}
