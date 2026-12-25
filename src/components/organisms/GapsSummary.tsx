import type { GapView } from "@/types/content";

/**
 * The landing's short list of gaps not yet closed: each named and costed, with
 * the fixes a chapter's link away on /roadmap (PRODUCT.md principle 4: the gaps
 * are load-bearing).
 *
 * A heading, not a label: it opens its own list, and a reader moving by headings
 * should land on the gaps.
 */
export function GapsSummary({ gaps }: { gaps: GapView[] }) {
  return (
    <>
      <h3 className="label gaps-summary__heading">Gaps and improvements</h3>
      <ul className="ruled-list gaps-summary__list">
        {gaps.map((gap) => (
          <li key={gap.gap} className="ruled-row split-row">
            <p className="gaps-summary__name">{gap.gap}</p>
            <p className="body-relaxed gaps-summary__consequence">{gap.consequence}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
