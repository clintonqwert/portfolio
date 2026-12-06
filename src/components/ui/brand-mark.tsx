import { cn } from "@/lib/utils";

/**
 * The CR mark: the site's logo, the negative-space CR from the brand sheet
 * (public/brand/cr-mark.png, also on the social card).
 *
 * Drawn from tokens in both themes rather than inverted for dark: the block
 * is the rail's ink and the letters are cut through to the rail behind it,
 * through a mask derived from the PNG (cr-mark-mask.png). So it is ink on
 * paper in the light theme and paper on ink in the dark one, the pair
 * check:contrast already holds, and it follows the palette if that changes.
 * The shape lives in .brand-mark (globals.css); a height sets its size.
 *
 * Decorative: whatever holds it names the destination.
 */
export function BrandMark({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("brand-mark h-7", className)} />;
}
