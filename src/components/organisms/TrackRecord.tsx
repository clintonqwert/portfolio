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
    <ol className="border-t border-line-strong">
      {roles.map((role, i) => (
        <li
          key={`${role.period}-${role.title}`}
          className="rise grid gap-x-8 gap-y-1.5 border-b border-line py-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]"
          style={{ "--i": Math.min(i, 3) } as React.CSSProperties}
        >
          <div className="pt-1 meta text-2xs uppercase tracking-[0.06em] text-faint">
            {role.period}
          </div>
          <div>
            <h3 className="display-tight text-xl leading-snug text-fg">{role.title}</h3>
            <p className="mt-0.5 font-mono text-xs text-muted">{role.org}</p>
            {isCompact ? null : (
              <p className="mt-2 max-w-[64ch] text-base leading-relaxed text-muted">
                {role.summary}
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
