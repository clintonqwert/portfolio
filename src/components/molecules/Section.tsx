import { cn } from "@/lib/utils";

/**
 * A workspace section. Padding is fluid rather than stepped so the rhythm
 * breathes on wide viewports without a breakpoint for every size.
 */
export function Section({
  children,
  className,
  hasDivider = true,
}: {
  children: React.ReactNode;
  className?: string;
  hasDivider?: boolean;
}) {
  return (
    <section
      className={cn(
        "px-6 sm:px-10 lg:px-14 py-[clamp(3rem,6vw,5rem)]",
        hasDivider && "border-t border-line-strong",
        className,
      )}
    >
      <div className="max-w-[1080px]">{children}</div>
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
  className?: string;
}) {
  return (
    <Tag
      className={cn(
        "font-display text-fg",
        Tag === "h3"
          ? "text-lg font-semibold leading-snug tracking-[-0.008em]"
          : "text-[clamp(1.6rem,3vw,2.15rem)] font-bold leading-[1.12] tracking-[-0.022em]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
