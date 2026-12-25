import { cn } from "@/lib/utils";

/**
 * A workspace section, with a divider above it by default.
 */
export function Section({
  children,
  className,
  hasDivider = true,
}: {
  children: React.ReactNode;
  /** Placement only. */
  className?: string;
  hasDivider?: boolean;
}) {
  return (
    <section
      className={cn("section", hasDivider && "section--divided", className)}
    >
      <div className="section__inner">{children}</div>
    </section>
  );
}

/** A section's heading, at the level its page needs. h1 and h2 look the same; h3 is smaller. */
export function SectionHeading({
  children,
  as: Tag = "h2",
  className,
}: {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3";
  /** Placement only. */
  className?: string;
}) {
  return (
    <Tag
      className={cn("section-heading", Tag === "h3" && "section-heading--h3", className)}
    >
      {children}
    </Tag>
  );
}
