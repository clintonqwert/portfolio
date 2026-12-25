import { Fragment } from "react";

import { StatusMark } from "@/components/atoms/StatusMark";
import { formatDay } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { GapView, Source } from "@/types/content";

/** Links separated by middots: in-page fixes, or a closed gap's pull requests. */
function Links({ links, isFixList }: { links: readonly Source[]; isFixList?: boolean }) {
  return links.map((link, i) => (
    <Fragment key={link.href}>
      {i > 0 ? " · " : null}
      <a href={link.href} className="text-link source-link" {...(isFixList && { "data-fix": "" })}>
        {link.label}
      </a>
    </Fragment>
  ));
}

/**
 * The gaps, kept small: the name, what it costs, and what fixes it. An open
 * gap links to its fix on this page; the fix is written once, on the item.
 *
 * A closed gap stays, struck through, and its closed date comes first in
 * reading order: screen readers mostly don't announce `<s>`, and reader mode
 * and a copy-paste drop it, so every reading starts with "Closed <date>"
 * before the old words.
 */
export function GapsList({ gaps }: { gaps: GapView[] }) {
  return (
    <ul className="ruled-list">
      {gaps.map((gap) => (
        <li
          key={gap.gap}
          className="ruled-row split-row"
        >
          <div className="gaps-list__cell">
            {gap.state === "closed" ? (
              <StatusMark isFilled label={`Closed ${formatDay(gap.closedOn)}`} className="gaps-list__status" />
            ) : null}
            <p className={cn("gaps-list__name", gap.state === "closed" && "gaps-list__name--closed")}>
              {gap.state === "closed" ? <s className="gaps-list__struck">{gap.gap}</s> : gap.gap}
            </p>
          </div>
          <div className="gaps-list__cell">
            <p className="body-relaxed gaps-list__consequence">
              {gap.state === "closed" ? <s className="gaps-list__struck">{gap.consequence}</s> : gap.consequence}
            </p>
            <p className="gaps-list__action">
              {gap.state === "closed" ? (
                <>
                  Closed by <Links links={gap.closedBy} />
                </>
              ) : gap.state === "open" ? (
                <>
                  Fix:{" "}
                  <Links isFixList links={gap.fixes.map((f) => ({ label: f.title, href: `#${f.id}` }))} />
                </>
              ) : (
                <>Meanwhile: {gap.mitigation}</>
              )}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
