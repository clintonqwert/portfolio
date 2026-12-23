import Link from "next/link";

import { BrandMark } from "@/components/atoms/BrandMark";
import { cn } from "@/lib/utils";

const TEXT = {
  /** The phone and tablet bar, and the menu's bar. */
  bar: "text-sm leading-[15px]",
  /** The head of the desktop rail. */
  rail: "text-base leading-[18px]",
} as const;

/**
 * The CR mark and the name beside it, the name on two lines (given names,
 * then the surname and its full stop), so the mark stands as tall as the
 * name (owner, 2026-12-05). One link home: the name is its accessible text,
 * the mark is decorative.
 *
 * `below` sits under the mark and the name, flush with the mark's left
 * edge (owner, 2026-12-05): the bar's breadcrumb, which sets its own space
 * above it, so a page without one leaves no gap. It is outside the link,
 * since it holds links of its own.
 */
export function Wordmark({
  name,
  size,
  below,
  className,
}: {
  name: string;
  size: keyof typeof TEXT;
  below?: React.ReactNode;
  className?: string;
}) {
  // Given names, then the surname; a one-word name is the second line alone.
  const split = name.lastIndexOf(" ");
  const first = split > 0 ? name.slice(0, split) : null;
  const last = split > 0 ? name.slice(split + 1) : name;
  return (
    <div className={cn("min-w-0", className)}>
      <Link href="/" className="flex items-center gap-3 no-underline">
        <BrandMark size={size} />
        <span
          className={cn(
            "min-w-0 font-display font-semibold uppercase tracking-[0.04em] text-rail-ink",
            TEXT[size],
          )}
        >
          {first ? <span className="block">{first}</span> : null}
          <span className="block">
            {last}
            <span aria-hidden="true">.</span>
          </span>
        </span>
      </Link>
      {below}
    </div>
  );
}
