"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

import type { NavEntry, NavHeading, NavLink } from "@/lib/content/navigation";

/**
 * Rail navigation that knows which page you are on.
 *
 * A nav that cannot tell you where you are is a list of links, not
 * navigation. This used to find the current *section* by observing `#hash`
 * targets, from when the site was one long page; every entry has been its own
 * route since, so the observer found nothing and no link was ever marked —
 * including on the case study you had just opened from the overview. The route
 * is the location now, so the route is what is compared.
 *
 * The links are real anchors and work before hydration; only the marker
 * needs the pathname.
 */
export function RailNav({
  links,
  variant,
}: {
  links: NavEntry[];
  variant: "rail" | "bar";
}) {
  return variant === "bar" ? <BarNav links={links} /> : <RailList links={links} />;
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

const EASE = "duration-[var(--duration-fast)] ease-[var(--ease-out-quart)]";

/**
 * One row of the rail, shared by links and by a heading that is also a page.
 *
 * The page you are on is an ink pill: the row is the site's .chip, its label
 * set semibold, and its number reversed with it. Other rows answer the
 * pointer with the sunk fill and ink text, and nothing moves, so the rows hold
 * still from page to page.
 *
 * 5px padding on a 20px line is a 30px row. The floor is the 24px WCAG 2.2
 * target minimum. A 32px row (py-1.5) put the rail 11px over a 1366x768
 * window, so the rows give back the 2px each.
 * outline-offset-2 keeps the focus ring off the pill's own ink, where an
 * ink ring would vanish.
 */
function rowClass(current: boolean) {
  return `group relative flex items-center gap-2 px-2.5 py-[5px] font-display text-md leading-5 no-underline outline-offset-2 transition-colors ${EASE} ${
    current ? "chip font-semibold" : "font-medium text-rail-muted hover:bg-sunk hover:text-rail-ink"
  }`;
}

function RailList({ links }: { links: NavEntry[] }) {
  const pathname = usePathname();
  const isCurrent = (href: string) => href === pathname;

  return (
    <ul className="space-y-px">
      {grouped(links).map((item) => {
        if (item.kind === "link") {
          return <RailLink key={item.href} link={item} current={isCurrent(item.href)} />;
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
                className={rowClass(current)}
              >
                {heading.label}
                {heading.index ? <Index value={heading.index} current={current} /> : null}
              </Link>
            ) : (
              <span className="block px-2.5 pb-1 pt-1.5 font-display text-2xs font-medium text-rail-muted">
                {heading.label}
              </span>
            )}

            {/* The group's pages are set in under their heading, so the pill
                on a nested page starts at the indent too. */}
            <ul className="ml-3 mt-px space-y-px">
              {item.links.map((link) => (
                <RailLink key={link.href} link={link} current={isCurrent(link.href)} />
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

function RailLink({ link, current }: { link: NavLink; current: boolean }) {
  return (
    <li>
      <Link
        href={link.href}
        aria-current={current ? "page" : undefined}
        className={rowClass(current)}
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
      className={`ml-auto meta leading-none transition-colors ${EASE} ${
        current ? "" : "text-rail-muted group-hover:text-rail-ink"
      }`}
    >
      {value}
    </span>
  );
}

/**
 * The same pages as a strip of pills, for the bar below lg.
 *
 * The strip is wider than a phone, and it used to load scrolled to its start
 * whatever the page: on /history the current pill sat 730px into a 375px
 * strip, so the one thing a nav has to say was off-screen. It now centres the
 * current pill on arrival and on every navigation.
 */
function BarNav({ links }: { links: NavEntry[] }) {
  const pathname = usePathname();
  const strip = useRef<HTMLDivElement>(null);
  const arrived = useRef(false);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const current = el.querySelector<HTMLElement>('[aria-current="page"]');
    if (current) {
      // Measured against the strip (relative, so it is the pill's
      // offsetParent) rather than with scrollIntoView, which would also
      // scroll the page under the sticky bar. On arrival it jumps; after
      // that it slides, unless the reader has asked for less motion.
      const glide =
        arrived.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollTo({
        left: current.offsetLeft - (el.clientWidth - current.offsetWidth) / 2,
        behavior: glide ? "smooth" : "auto",
      });
    }
    arrived.current = true;
  }, [pathname]);

  // A heading with no href (e.g. "DriftPilot Studio") is a label with
  // nothing to open, so it is dropped from the flat strip rather than
  // rendered as a dead pill.
  const items = links.filter(
    (l): l is NavEntry & { href: string } => Boolean(l.href),
  );
  return (
    <div ref={strip} className="strip relative overflow-x-auto">
      <ul className="flex w-max gap-1 px-4 py-2">
        {items.map((link) => {
          const isActive = link.href === pathname;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`block whitespace-nowrap px-2.5 py-1.5 font-display text-sm leading-4 no-underline transition-colors ${EASE} ${
                  isActive ? "chip font-semibold" : "font-medium text-rail-muted hover:text-rail-ink"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
