import { cn } from "@/lib/utils";

/**
 * The résumé download, in the accent, wherever it appears: the rail, the phone
 * menu, the phone profile, the overview's hero and contact block, and every
 * page's close (owner, 2026-12-05). It is set apart from the nav's ink pill
 * on purpose: the pill says where you are; this says "act here", the job
 * PRODUCT.md gives the accent.
 *
 * - size: compact in the rail and every page's close; touch, a size up and about 43px
 *   tall, in the phone's menu and profile; large, the mono action voice, in the
 *   overview's hero and contact block.
 * - gap: more room before the arrow where the button shrinks to its words.
 * - tone: "on-ink" on an ink block, where hover goes to paper, since the usual
 *   ink would vanish into the block.
 */
export function ResumeButton({
  href,
  size = "compact",
  gap = "default",
  tone = "default",
  className,
  children = "Résumé",
}: {
  href: string;
  size?: "compact" | "touch" | "large";
  gap?: "default" | "wide" | "wider";
  tone?: "default" | "on-ink";
  /** Placement only, such as `mt-3`. */
  className?: string;
  /** The label, "Résumé" unless a place needs more ("Download résumé"). */
  children?: React.ReactNode;
}) {
  return (
    <a
      href={href}
      download
      className={cn(
        "fade-colors resume-button",
        `resume-button--${size}`,
        gap !== "default" && `resume-button--gap-${gap}`,
        tone !== "default" && `resume-button--${tone}`,
        className,
      )}
    >
      <span className="resume-button__label">{children}</span>
      <span aria-hidden="true">↓</span>
    </a>
  );
}
