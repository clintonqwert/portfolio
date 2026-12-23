"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import type { NavEntry } from "@/types/content";

/**
 * The breadcrumb, as the phone bar's second line under the name: the page's
 * group, when it has one, then the page. The name above it already links
 * home, so the trail starts below the overview. It is drawn from the rail's
 * own list, the same nesting the sheet shows, and it replaces the pages' own
 * breadcrumb below lg, which would only say it again.
 */
export function BarCrumbs({ links }: { links: NavEntry[] }) {
  const pathname = usePathname();
  const at = links.findIndex((l) => l.href === pathname);
  const page = links[at];
  if (!page) return null;
  const trail: { label: string; href?: string }[] = [];
  if (page.kind === "link" && page.indent) {
    // An unindented link closes the group above it, as it does in the rail, so
    // the search stops there rather than reaching back to an earlier heading.
    const above = links.slice(0, at).findLast((l) => l.kind === "heading" || !l.indent);
    if (above?.kind === "heading") trail.push({ label: above.label, href: above.href });
  }
  trail.push({ label: page.label });

  return (
    <nav aria-label="Breadcrumb" data-bar-crumbs className="bar-crumbs">
      <ol className="bar-crumbs__list">
        {trail.map((crumb, i) => {
          const isLast = i === trail.length - 1;
          return (
            <li key={crumb.label} className="bar-crumbs__item">
              {crumb.href && !isLast ? (
                <Link href={crumb.href} className="bar-crumbs__crumb bar-crumbs__link">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className="bar-crumbs__crumb">
                  {crumb.label}
                </span>
              )}
              {!isLast ? <span aria-hidden="true">/</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
