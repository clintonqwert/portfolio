import { EASE } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";

/**
 * The résumé download, in the accent: the rail's, the phone menu's and the
 * phone profile's. It is set apart from the nav's ink pill on purpose (owner,
 * 2026-12-05). The pill says where you are; this says "act here", the job
 * PRODUCT.md gives the accent, so it matches the overview's primary action
 * ("View selected work") rather than the nav.
 *
 * Paper text on the accent is held at AA in both themes by check:contrast,
 * and hover goes to ink, as the overview's action does. outline-offset-2
 * keeps the focus ring clear of the fill.
 */
export function ResumeButton({
  href,
  className,
}: {
  href: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      download
      className={cn(
        "flex items-center justify-between gap-2 bg-accent px-3 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.08em] text-canvas no-underline outline-offset-2 transition-colors hover:bg-ink",
        EASE,
        className,
      )}
    >
      Résumé
      <span aria-hidden="true">↓</span>
    </a>
  );
}
