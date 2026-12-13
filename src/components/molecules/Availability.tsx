import { Location } from "@/components/atoms/Location";
import { cn } from "@/lib/utils";
import type { ProfileSummary } from "@/types/content";

/**
 * Availability as a status and what it covers. The status is a small ringed
 * label with the glowing accent dot (.status-dot), short enough never to
 * wrap, so the dot always sits beside its word; the roles are the line under
 * it and wrap freely. A dot beside a two-line sentence had to pick a line to
 * sit on, and it looked lost on either (owner, 2026-12-05).
 *
 * `align` centres both lines in the phone profile; elsewhere they sit flush
 * left with the rest of the rail. With `area`, the location joins the status
 * on its line (the phone profile: "Open to work | Metro Vancouver").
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
  align?: "center" | "start";
  className?: string;
}) {
  const status = (
    <p className="inline-flex items-center gap-2 px-2 py-1 font-display text-3xs font-semibold uppercase leading-none tracking-[0.1em] text-rail-ink shadow-[inset_0_0_0_1px_var(--color-rail-line)]">
      <span aria-hidden="true" className="status-dot" />
      {availability.status}
    </p>
  );
  return (
    <div className={cn("flex flex-col gap-1.5", align === "center" ? "items-center text-center" : "items-start", className)}>
      {area ? (
        <div className="flex items-center gap-2.5">
          {status}
          <span aria-hidden="true" className="h-3.5 w-px bg-rail-line" />
          <Location area={area} />
        </div>
      ) : (
        status
      )}
      <p className="text-pretty meta text-rail-muted">{availability.roles}</p>
    </div>
  );
}
