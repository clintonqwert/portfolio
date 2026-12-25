import { Icon } from "@/components/atoms/Icons";
import { cn } from "@/lib/utils";

/** Where, as a region beside a pin (owner, 2026-12-05). */
export function Location({
  area,
  className,
}: {
  area: string;
  /** Placement only, such as `mt-1.5`. */
  className?: string;
}) {
  return (
    <p className={cn("meta location", className)}>
      <Icon name="pin" size="sm" />
      {area}
    </p>
  );
}
