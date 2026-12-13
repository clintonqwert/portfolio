"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { EASE } from "@/components/atoms/recipes";
import { cn } from "@/lib/utils";
import type { NavEntry, NavHeading, NavLink } from "@/types/content";

/**
 * Rail navigation that knows which page you are on.
 *
 * A nav that cannot tell you where you are is a list of links, not
 * navigation. The route is the location, so the route is what is compared.
 * The links are real anchors and work before hydration; only the marker
 * needs the pathname.
 *
 * `rail` is the desktop sidebar. `sheet` is the same list in the phone's
 * menu, with taller rows for a thumb: one list, so the two can never
 * disagree about the pages or their order.
 */
export function RailNav({
  links,
  variant,
}: {
  links: NavEntry[];
  variant: "rail" | "sheet";
}) {
  return <RailList links={links} roomy={variant === "sheet"} />;
}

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
    const parent = links.slice(0, at).findLast((l) => l.kind === "heading");
    if (parent) trail.push({ label: parent.label, href: parent.href });
  }
  trail.push({ label: page.label });

  return (
    <nav aria-label="Breadcrumb" data-bar-crumbs className="mt-1.5 min-w-0">
      <ol className="flex items-center gap-1.5 truncate font-display text-3xs font-medium uppercase leading-4 tracking-[0.08em] text-rail-muted">
        {trail.map((crumb, i) => {
          const last = i === trail.length - 1;
          return (
            <li key={crumb.label} className="flex min-w-0 items-center gap-1.5">
              {crumb.href && !last ? (
                <Link href={crumb.href} className="truncate no-underline hover:text-rail-ink">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className={cn("truncate", last && "text-rail-ink")}>
                  {crumb.label}
                </span>
              )}
              {!last ? <span aria-hidden="true">/</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** A heading and the indented links under it. */
interface NavGroup {
  kind: "group";
  heading: NavHeading;
  links: NavLink[];
}

/**
 * The rail's entries with each heading holding the indented links beneath it,
 * so a group is a list inside the list: drawn as one, and read out as one.
 * The rule is getReadingOrder's — an unindented link closes the group above
 * it — so the nesting can never disagree with the reading path.
 */
function grouped(entries: NavEntry[]): (NavLink | NavGroup)[] {
  const out: (NavLink | NavGroup)[] = [];
  for (const entry of entries) {
    const last = out.at(-1);
    if (entry.kind === "heading") out.push({ kind: "group", heading: entry, links: [] });
    else if (entry.indent && last?.kind === "group") last.links.push(entry);
    else out.push(entry);
  }
  return out;
}

/**
 * One row of the rail, shared by links and by a heading that is also a page.
 *
 * Labels are set in capitals, the voice of every page's hero title. The page
 * you are on is an ink pill: the row is the site's .chip, its label set
 * semibold, and its number reversed with it. Other rows answer the pointer
 * with the sunk fill and ink text, and nothing moves, so the rows hold still
 * from page to page.
 *
 * In the rail, 5px padding on a 20px line is a 30px row: over the 24px WCAG
 * 2.2 target floor, and short enough to fit a 1366x768 window (32px rows put
 * it 11px over). In the phone's sheet the rows are 38px: well over the
 * target floor, and short enough that the whole menu, under its two-line
 * wordmark, fits a 375x800 phone.
 * outline-offset-2 keeps the focus ring off the pill's own ink.
 */
function rowClass(current: boolean, roomy: boolean) {
  return cn(
    "group relative flex items-center gap-2 px-2.5 font-display uppercase leading-5 tracking-[0.06em] no-underline outline-offset-2 transition-colors",
    EASE,
    roomy ? "py-[9px] text-sm" : "py-[5px] text-xs",
    current ? "chip font-semibold" : "font-medium text-rail-muted hover:bg-sunk hover:text-rail-ink",
  );
}

function RailList({ links, roomy }: { links: NavEntry[]; roomy: boolean }) {
  const pathname = usePathname();
  const isCurrent = (href: string) => href === pathname;

  return (
    <ul className="space-y-px">
      {grouped(links).map((item) => {
        if (item.kind === "link") {
          return <RailLink key={item.href} link={item} current={isCurrent(item.href)} roomy={roomy} />;
        }

        const { heading } = item;
        const current = heading.href ? isCurrent(heading.href) : false;
        // my-2 separates a group from its neighbours. The margins collapse,
        // so the pages after the last group get the same 8px the groups do.
        return (
          <li key={heading.label} className="my-2">
            {heading.href ? (
              // A heading that is also a page (AutoTrader.ca) is a row like
              // any link, with a number. One that is not (DriftPilot Studio)
              // is a small muted caption with neither, which is how a reader
              // tells them apart.
              <Link
                href={heading.href}
                aria-current={current ? "page" : undefined}
                className={rowClass(current, roomy)}
              >
                {heading.label}
                {heading.index ? <Index value={heading.index} current={current} /> : null}
              </Link>
            ) : (
              <span className="block px-2.5 pb-1 pt-1.5 font-display text-3xs font-medium uppercase tracking-[0.1em] text-rail-muted">
                {heading.label}
              </span>
            )}

            {/* The group's pages are set in under their heading, so the pill
                on a nested page starts at the indent too. */}
            <ul className="ml-3 mt-px space-y-px">
              {item.links.map((link) => (
                <RailLink key={link.href} link={link} current={isCurrent(link.href)} roomy={roomy} />
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function RailLink({
  link,
  current,
  roomy,
}: {
  link: NavLink;
  current: boolean;
  roomy: boolean;
}) {
  return (
    <li>
      <Link
        href={link.href}
        aria-current={current ? "page" : undefined}
        className={rowClass(current, roomy)}
      >
        <span className="min-w-0 truncate">{link.label}</span>
        <Index value={link.index} current={current} />
      </Link>
    </li>
  );
}

/**
 * The page's number, right-aligned like a contents page. It is the number the
 * page's hero and chapter bar carry, so the "02" a reader sees there can be
 * found here. Inside the pill it takes the pill's paper colour; elsewhere it
 * recedes until its row is hovered. data-index is what the behaviour check
 * reads to hold it equal to the hero's.
 */
function Index({ value, current }: { value: string; current: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-index
      className={cn(
        "ml-auto meta leading-none transition-colors",
        EASE,
        !current && "text-rail-muted group-hover:text-rail-ink",
      )}
    >
      {value}
    </span>
  );
}
