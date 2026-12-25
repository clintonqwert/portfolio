import { Fragment } from "react";

import { formatDay } from "@/lib/dates";
import type { RoadmapGroup } from "@/types/content";

/**
 * One section per horizon. Lists rather than a table: the old gaps table
 * needed sideways scrolling on a phone, and an item is a title, a line and
 * its sources, which reads down a narrow screen without help. Each item's id
 * is its anchor, so a gap's "Closed by" link can land on it. The accessor
 * leaves out empty horizons, so every group here has items.
 */
export function RoadmapList({ groups }: { groups: RoadmapGroup[] }) {
  return (
    <div className="roadmap-list">
      {groups.map((group) => (
        <section key={group.horizon} aria-labelledby={`horizon-${group.horizon}`}>
          <h3 id={`horizon-${group.horizon}`} className="display-tight roadmap-list__title">
            {group.title}
          </h3>
          <p className="roadmap-list__meaning">{group.meaning}</p>
          <ul className="ruled-list roadmap-list__items">
            {group.items.map((item) => (
              <li
                key={item.id}
                id={item.id}
                className="ruled-row split-row roadmap-list__item"
              >
                <div className="roadmap-list__cell">
                  <p className="roadmap-list__project">
                    {item.project}
                    {item.shippedOn ? ` · ${formatDay(item.shippedOn)}` : ""}
                  </p>
                  <h4 className="roadmap-list__item-title">{item.title}</h4>
                </div>
                <div className="roadmap-list__cell">
                  <p className="body-relaxed roadmap-list__detail">{item.detail}</p>
                  <p className="roadmap-list__sources">
                    {item.sources.map((source, i) => (
                      <Fragment key={source.href + source.label}>
                        {i > 0 ? " · " : null}
                        <a href={source.href} className="text-link source-link">
                          {source.label}
                        </a>
                      </Fragment>
                    ))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
