import { cn } from "@/lib/utils";

/** What the chapter bar needs to know about each chapter on the page. */
export interface ChapterRef {
  id: string;
  number: string;
  title: string;
}

/**
 * One numbered chapter of a secondary page.
 *
 * The number is a real position — chapters are read in order, and the chapter
 * bar counts them — and it sits in the same ink chip the rail's page numbers
 * use, so it reads as this system's numbering rather than decoration.
 *
 * `tone="ink"` inverts the chapter into a solid block — the `.chip` surface,
 * which this design reserves for what must be stopped on, used once per page
 * at most. Inside it every line of text is `surface` on `fg`, a pair the
 * contrast gate already checks in both themes — hierarchy comes from size and
 * case there, not from a lighter grey that would need a pair of its own. Being
 * a chip is also what turns the focus ring to paper inside it.
 */
export function Chapter({
  id,
  number,
  title,
  children,
  wide,
  tone = "canvas",
}: {
  id: string;
  number: string;
  title: string;
  /** The argument, in the right-hand column. */
  children: React.ReactNode;
  /** A row across the whole sheet under both columns — a diagram, figures. */
  wide?: React.ReactNode;
  tone?: "canvas" | "ink";
}) {
  const isInk = tone === "ink";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn("chapter", isInk && "chip chapter--ink")}
    >
      <div className="sheet">
        <div className={cn("chapter__frame", !isInk && "chapter__frame--ruled")}>
          <div className="chapter__body">
            <header className="chapter__head">
              <div className="chapter__number-row">
                <span className={cn("meta index-chip chapter__number", !isInk && "chip")}>{number}</span>
                <span aria-hidden="true" className="chapter__rule" />
              </div>
              <h2
                id={`${id}-title`}
                className="display-tight chapter__title"
              >
                {title}
              </h2>
            </header>

            <div className="chapter__content">{children}</div>
          </div>

          {wide ? <div className="chapter__wide">{wide}</div> : null}
        </div>
      </div>
    </section>
  );
}
