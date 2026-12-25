import Image from "next/image";

import { ShotCaption } from "@/components/molecules/ShotCaption";
import { ShotPan } from "@/components/molecules/ShotPan";
import { media } from "@/lib/design-tokens";
import { panDuration } from "@/lib/pan";
import { cn } from "@/lib/utils";
import type { ImageSlot } from "@/types/content";

/**
 * `sizes` for a case-study hero's shot: beside the title from xl (half the
 * sheet), the sheet's width beside the rail from lg (the viewport less the
 * 236px rail and the sheet's gutters), and the viewport below that. The
 * switches are the page's own breakpoints, from design-tokens, so the image
 * is chosen for the layout the hero is actually in.
 */
export const HERO_SIZES = `${media.xl} 560px, ${media.lg} calc(100vw - 332px), 100vw`;

/**
 * Height over width past which a capture is a page to pan through rather
 * than a view to show whole: the AutoSync inventory and the Tadvantage SEO
 * page are. Never a hero's: the tablet hero sizes its frame itself
 * (page-hero.css), and a pan window inside it would fight that.
 */
const TALL = 0.8;

/**
 * A screenshot shown at the size the work deserves, captioned like a figure on
 * a drawing: number, what it shows, then where it came from.
 *
 * When the slot knows its source the frame is a link to it, so the image is
 * proof you can open rather than a picture of a claim. Sized from the slot's
 * own pixels, so the frame holds the image's exact shape before a byte of it
 * arrives — no layout shift, however late it loads.
 *
 * The hero shot unveils once on load and drifts as the hero leaves; a figure
 * further down reveals as it scrolls into view instead, since by the time a
 * reader reaches it a load animation has long since finished unseen.
 *
 * A tall capture, on a phone or tablet, shows through a 16:10 window and
 * pans down the page on its own with a Pause button, the same as the
 * overview's work cards (ShotPan, .shot__window). From lg it shows whole.
 */
export function Shot({
  image,
  figure,
  caption,
  sizes,
  isHero = false,
}: {
  image: ImageSlot;
  /** Figure number on this page, e.g. "01". */
  figure: string;
  /** What the figure shows, when the page has something to say about it. */
  caption?: string;
  /** Rendered width hints for the srcset — see next/image `sizes`. */
  sizes: string;
  /** Above the fold: fetched first, since it is likely the largest paint. */
  isHero?: boolean;
}) {
  const img = (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      loading={isHero ? "eager" : "lazy"}
      fetchPriority={isHero ? "high" : undefined}
      className="shot-frame__media"
    />
  );

  const source = image.source;
  // A capture past TALL (height over 0.8 of its width) is a page, not a
  // view: below lg it shows through a window and pans down it, like a work
  // card.
  const isTall = !isHero && image.height / image.width > TALL;
  const frameClass = cn("shot-frame", isTall && "shot__window");
  const frameStyle = isTall
    ? ({ "--pan": panDuration(image.width, image.height) } as React.CSSProperties)
    : undefined;
  const frame = source ? (
    <a
      href={source.href}
      className={frameClass}
      style={frameStyle}
      aria-label={`${image.alt} — open ${source.label}`}
    >
      {img}
    </a>
  ) : (
    <div className={frameClass} style={frameStyle}>
      {img}
    </div>
  );

  return (
    <div className={isHero ? "shot__drift" : undefined}>
      <figure className={isHero ? "shot__unveil" : "shot-reveal"}>
        {isTall ? <ShotPan>{frame}</ShotPan> : frame}
        <ShotCaption
          figure={figure}
          caption={caption}
          source={source}
          isPending={image.isPlaceholder}
        />
      </figure>
    </div>
  );
}
