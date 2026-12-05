import Image from "next/image";

import { cn } from "@/lib/utils";

/**
 * The CR mark: the site's logo, the negative-space CR from the brand sheet
 * (public/brand/cr-mark.png, also on the social card). Ink in the light
 * theme; in the dark theme .brand-mark inverts it to paper, as an ink chip
 * does, so it is always the block that stands out from the rail.
 *
 * Decorative: whatever holds it names the destination.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/cr-mark.png"
      alt=""
      aria-hidden="true"
      width={360}
      height={303}
      sizes="48px"
      className={cn("brand-mark h-7 w-auto shrink-0", className)}
    />
  );
}
