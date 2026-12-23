import { Location } from "@/components/atoms/Location";
import { cn } from "@/lib/utils";
import type { ProfileSummary } from "@/types/content";

/**
 * Availability as a status and what it covers. The status is a small ringed
 * label with the glowing accent dot, short enough never to
 * wrap, so the dot always sits beside its word; the roles are the line under
 * it and wrap freely. A dot beside a two-line sentence had to pick a line to
 * sit on, and it looked lost on either (owner, 2026-12-05).
 *
 * `align` centres both lines in the phone profile, until it sits beside the
 * portrait from md; elsewhere they sit flush left with the rest of the rail.
 * With `area`, the location joins the status on its line (the phone profile:
 * "Open to work | Metro Vancouver").
 *
 * The desktop rail, the phone menu and the overview's phone profile all pass
 * it from the same ProfileSummary, so they can never disagree.
 */
export function Availability({
  availability,
  area,
  align = "start",
  className,
}: {
  availability: ProfileSummary["availability"];
  /** Where, beside the status on one line, split by a hairline. */
  area?: string;
  align?: "start" | "center-until-md";
  /** Placement only, such as `mt-3`. */
  className?: string;
}) {
  const status = (
    <p className="availability__status">
      <span aria-hidden="true" className="availability__dot" />
      {availability.status}
    </p>
  );
  return (
    <div className={cn("availability", `availability--${align}`, className)}>
      {area ? (
        <div className="availability__line">
          {status}
          <span aria-hidden="true" className="availability__divider" />
          <Location area={area} />
        </div>
      ) : (
        status
      )}
      <p className="meta availability__roles">{availability.roles}</p>
    </div>
  );
}
