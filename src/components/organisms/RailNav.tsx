"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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
  return <RailList links={links} isRoomy={variant === "sheet"} />;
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
 * The page you are on is an ink pill: the row is the site's .chip, its label
 * set semibold, and its number reversed with it (rail-nav.css).
 */
function rowClass(isCurrent: boolean, isRoomy: boolean) {
  return cn("fade-colors rail-nav__row", isRoomy && "rail-nav__row--roomy", isCurrent && "chip");
}

function RailList({ links, isRoomy }: { links: NavEntry[]; isRoomy: boolean }) {
  const pathname = usePathname();
  const isCurrent = (href: string) => href === pathname;

  return (
    <ul className="rail-nav">
      {grouped(links).map((item) => {
        if (item.kind === "link") {
          return <RailLink key={item.href} link={item} isCurrent={isCurrent(item.href)} isRoomy={isRoomy} />;
        }

        const { heading } = item;
        const isHeadingCurrent = heading.href ? isCurrent(heading.href) : false;
        return (
          <li key={heading.label} className="rail-nav__group">
            {heading.href ? (
              // A heading that is also a page (AutoTrader.ca) is a row like
              // any link, with a number. One that is not (DriftPilot Studio)
              // is a small muted caption with neither, which is how a reader
              // tells them apart.
              <Link
                href={heading.href}
                aria-current={isHeadingCurrent ? "page" : undefined}
                className={rowClass(isHeadingCurrent, isRoomy)}
              >
                {heading.label}
                {heading.index ? <Index value={heading.index} /> : null}
              </Link>
            ) : (
              <span className="rail-nav__caption">
                {heading.label}
              </span>
            )}

            <ul className="rail-nav__sublist">
              {item.links.map((link) => (
                <RailLink key={link.href} link={link} isCurrent={isCurrent(link.href)} isRoomy={isRoomy} />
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
  isCurrent,
  isRoomy,
}: {
  link: NavLink;
  isCurrent: boolean;
  isRoomy: boolean;
}) {
  return (
    <li>
      <Link
        href={link.href}
        aria-current={isCurrent ? "page" : undefined}
        className={rowClass(isCurrent, isRoomy)}
      >
        <span className="rail-nav__label">{link.label}</span>
        <Index value={link.index} />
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
function Index({ value }: { value: string }) {
  return (
    <span aria-hidden="true" data-index className="meta fade-colors rail-nav__index">
      {value}
    </span>
  );
}
