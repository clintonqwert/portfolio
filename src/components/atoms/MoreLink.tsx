import Link from "next/link";

import { cn } from "@/lib/utils";

/** A chapter's way onward, to the page that holds the rest. */
export function MoreLink({
  href,
  className,
  children,
}: {
  href: string;
  /** Placement only, such as `mt-8`. */
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={cn("fade-colors more-link", className)}>
      {children}
      <span aria-hidden="true" className="fast-move more-link__arrow">
        →
      </span>
    </Link>
  );
}
