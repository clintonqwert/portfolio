/**
 * The CR mark: the site's logo, the negative-space CR from the brand sheet
 * (public/brand/cr-mark.png, also on the social card).
 *
 * Drawn from tokens in both themes rather than inverted for dark: the block
 * is the rail's ink and the letters are cut through to the rail behind it,
 * through a mask derived from the PNG (cr-mark-mask.png). So it is ink on
 * paper in the light theme and paper on ink in the dark one, the pair
 * check:contrast already holds, and it follows the palette if that changes.
 * Its size matches the two lines of the name beside it (Wordmark).
 *
 * Decorative: whatever holds it names the destination.
 */
export function BrandMark({ size }: { size: "bar" | "rail" }) {
  return <span aria-hidden="true" className={`brand-mark brand-mark--${size}`} />;
}
