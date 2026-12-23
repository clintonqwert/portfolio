import { cn } from "@/lib/utils";

/**
 * A status as a label with a square marker: solid when built or shipped,
 * open when planned. The words carry the meaning; the marker only lets a
 * reader scanning tell the two apart at a glance, so it is hidden from
 * assistive tech rather than announced twice.
 */
export function StatusMark({
  isFilled,
  label,
  className,
}: {
  isFilled: boolean;
  label: string;
  /** Placement only, such as `mt-2`. */
  className?: string;
}) {
  return (
    <span className={cn("label status-mark", isFilled && "status-mark--filled", className)}>
      <span aria-hidden="true" className="status-mark__marker" />
      {label}
    </span>
  );
}
