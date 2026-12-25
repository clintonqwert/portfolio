import { cn } from "@/lib/utils";

/**
 * A paragraph set apart from a page's lists and chapters.
 * - lead: opens a chapter, at reading size.
 * - aside: closes one, in italics.
 * - message: at body size, on a page with little else on it.
 */
export function Note({
  variant,
  className,
  children,
}: {
  variant: "lead" | "aside" | "message";
  /** Placement only, such as `mt-8`. */
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={cn("note", `note--${variant}`, className)}>{children}</p>;
}
