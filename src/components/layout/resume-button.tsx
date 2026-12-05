import { EASE } from "@/components/ui/recipes";
import { cn } from "@/lib/utils";

/**
 * The résumé download, in the accent, wherever it appears: the rail, the phone
 * menu, the phone profile, the overview's hero and contact block, and every
 * page's close (owner, 2026-12-05). It is set apart from the nav's ink pill on purpose (owner,
 * 2026-12-05). The nav's ink pill says where you are; this says "act
 * here", the job PRODUCT.md gives the accent.
 *
 * Paper text on the accent is held at AA in both themes by check:contrast
 * (so nothing inside it is dimmed), and hover goes to ink, or to paper on
 * an ink block. outline-offset-2 keeps the focus ring clear of the fill.
 */
export function ResumeButton({
  href,
  className,
  children = "Résumé",
}: {
  href: string;
  className?: string;
  /** The label, "Résumé" unless a place needs more ("Download résumé"). */
  children?: React.ReactNode;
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
      <span className="flex items-baseline gap-2">{children}</span>
      <span aria-hidden="true">↓</span>
    </a>
  );
}
