import { cn } from "@/lib/utils";
import type { Principle } from "@/types/content";

/**
 * Principles in two columns from sm, each rising a beat after its neighbour.
 * `spacing` sets the gap under a title: "tight" on /history, which lists all of
 * them.
 */
export function PrincipleList({
  principles,
  spacing = "default",
}: {
  principles: Principle[];
  spacing?: "default" | "tight";
}) {
  return (
    <ul className={cn("ruled-list principle-list", spacing === "tight" && "principle-list--tight")}>
      {principles.map((principle, i) => (
        <li
          key={principle.title}
          className="rise ruled-row principle-list__item"
          style={{ "--i": i % 2 } as React.CSSProperties}
        >
          <h3 className="display-tight principle-list__title">{principle.title}</h3>
          <p className="body-relaxed principle-list__body">{principle.body}</p>
        </li>
      ))}
    </ul>
  );
}
