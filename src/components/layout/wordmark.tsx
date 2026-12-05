import Link from "next/link";

import { BrandMark } from "@/components/ui/brand-mark";
import { cn } from "@/lib/utils";

const SIZE = {
  /** The phone and tablet bar, and the menu's bar. */
  bar: { mark: "h-[30px]", text: "text-sm leading-[15px]", indent: "pl-[48px]" },
  /** The head of the desktop rail. */
  rail: { mark: "h-[36px]", text: "text-base leading-[18px]", indent: "pl-[55px]" },
} as const;

/**
 * The CR mark and the name beside it, the name on two lines (given names,
 * then the surname and its full stop), so the mark stands as tall as the
 * name (owner, 2026-12-05). One link home: the name is its accessible text,
 * the mark is decorative.
 *
 * `below` sits under the name, set in to the name's edge rather than the
 * mark's: the bar's breadcrumb. It is outside the link, since it holds links
 * of its own.
 */
export function Wordmark({
  name,
  size,
  below,
  className,
}: {
  name: string;
  size: keyof typeof SIZE;
  below?: React.ReactNode;
  className?: string;
}) {
  const s = SIZE[size];
  const split = name.lastIndexOf(" ");
  return (
    <div className={cn("min-w-0", className)}>
      <Link href="/" className="flex items-center gap-3 no-underline">
        <BrandMark className={s.mark} />
        <span
          className={cn(
            "min-w-0 font-display font-semibold uppercase tracking-[0.04em] text-rail-ink",
            s.text,
          )}
        >
          <span className="block">{name.slice(0, split)}</span>
          <span className="block">
            {name.slice(split + 1)}
            <span aria-hidden="true">.</span>
          </span>
        </span>
      </Link>
      {below ? <div className={cn("mt-1", s.indent)}>{below}</div> : null}
    </div>
  );
}
