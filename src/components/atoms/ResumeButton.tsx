import { EASE } from "@/components/atoms/recipes";
import { cn } from "@/lib/utils";

/**
 * How the button is set, by where it sits:
 * - compact: small capitals, in the rail and every page's close.
 * - touch: the same voice a size up, 44px tall, in the phone's menu and
 *   profile, where it is in thumb reach.
 * - large: the mono action voice of the overview's hero and contact block,
 *   beside the other action it pairs with.
 */
const SIZE = {
  compact: "px-3 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.08em]",
  touch: "px-3 py-3 font-display text-sm font-semibold uppercase tracking-[0.08em]",
  large: "px-5 py-3 font-mono text-sm",
} as const;

/**
 * The résumé download, in the accent, wherever it appears: the rail, the phone
 * menu, the phone profile, the overview's hero and contact block, and every
 * page's close (owner, 2026-12-05). It is set apart from the nav's ink pill
 * on purpose: the pill says where you are; this says "act here", the job
 * PRODUCT.md gives the accent.
 *
 * Paper text on the accent is held at AA in both themes by check:contrast
 * (so nothing inside it is dimmed), and hover goes to ink, or to paper on
 * an ink block (the caller's hover classes). outline-offset-2 keeps the
 * focus ring clear of the fill.
 */
export function ResumeButton({
  href,
  size = "compact",
  className,
  children = "Résumé",
}: {
  href: string;
  size?: keyof typeof SIZE;
  className?: string;
  /** The label, "Résumé" unless a place needs more ("Download résumé"). */
  children?: React.ReactNode;
}) {
  return (
    <a
      href={href}
      download
      className={cn(
        "flex items-center justify-between gap-2 bg-accent text-accent-fg no-underline outline-offset-2 transition-colors hover:bg-accent-hover",
        SIZE[size],
        EASE,
        className,
      )}
    >
      <span className="flex items-baseline gap-2">{children}</span>
      <span aria-hidden="true">↓</span>
    </a>
  );
}
