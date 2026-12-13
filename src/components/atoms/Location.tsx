import { Icon } from "@/components/atoms/Icons";
import { cn } from "@/lib/utils";

/** Where, as a region beside a pin (owner, 2026-12-05). */
export function Location({ area, className }: { area: string; className?: string }) {
  return (
    <p className={cn("flex items-center gap-1.5 meta text-rail-muted", className)}>
      <Icon name="pin" className="size-3.5" />
      {area}
    </p>
  );
}
