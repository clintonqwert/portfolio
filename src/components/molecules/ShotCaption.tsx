import { cn } from "@/lib/utils";

/**
 * A figure's caption, like a figure on a drawing: number, what it shows, then
 * where it came from. Shared by the screenshot and the recording, so the two
 * kinds of figure caption themselves identically.
 *
 * `shouldLinkSource`: a screenshot's frame is itself the link to its source, so its
 * caption only names it. A recording's frame holds the video and its control,
 * so there the caption carries the link.
 */
export function ShotCaption({
  figure,
  caption,
  source,
  shouldLinkSource = false,
  isPending = false,
}: {
  figure: string;
  caption?: string;
  source?: { label: string; href: string };
  shouldLinkSource?: boolean;
  /** The asset is a placeholder: say so, rather than pass it off as the work. */
  isPending?: boolean;
}) {
  return (
    <figcaption
      className={cn("meta shot-caption", caption && "shot-caption--with-text")}
    >
      <span className="label shot-caption__figure">Fig. {figure}</span>
      {caption ? (
        <span className="shot-caption__text">{caption}</span>
      ) : null}
      {source ? (
        <span className="shot-caption__source">
          {shouldLinkSource ? (
            <a
              href={source.href}
              className="text-link source-link"
            >
              {source.label}
            </a>
          ) : (
            source.label
          )}
        </span>
      ) : null}
      {isPending ? <span className="shot-caption__pending">Screenshot pending</span> : null}
    </figcaption>
  );
}
