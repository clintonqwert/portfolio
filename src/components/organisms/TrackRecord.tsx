import type { Role } from "@/types/content";

/**
 * The track record as ruled rows: period in the margin, then the role, then
 * what it amounted to. A list of dated rows rather than a timeline of dots —
 * PRODUCT.md rules the dots out, and the dates are the part a reader checks.
 */
export function TrackRecord({
  roles,
  isCompact = false,
}: {
  roles: Role[];
  /** Period, title and organisation only: the landing's summary of /history. */
  isCompact?: boolean;
}) {
  return (
    <ol className="ruled-list">
      {roles.map((role, i) => (
        <li
          key={`${role.period}-${role.title}`}
          className="rise ruled-row track-record__role"
          style={{ "--i": Math.min(i, 3) } as React.CSSProperties}
        >
          <div className="meta track-record__period">
            {role.period}
          </div>
          <div>
            <h3 className="display-tight track-record__title">{role.title}</h3>
            <p className="track-record__org">{role.org}</p>
            {isCompact ? null : (
              <p className="body-relaxed track-record__summary">
                {role.summary}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
