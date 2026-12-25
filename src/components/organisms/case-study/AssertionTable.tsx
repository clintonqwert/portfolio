import type { Assertion } from "@/types/content";

/**
 * Tables carry a min-width so their columns stay legible, and scroll inside
 * this wrapper rather than widening the page.
 */
function TableFrame({
  caption,
  children,
  minWidth,
  footer,
}: {
  caption: string;
  children: React.ReactNode;
  minWidth: string;
  /** Below the table, inside its frame: where to check what it says. */
  footer?: React.ReactNode;
}) {
  return (
    <div className="assertion-table">
      <table className="assertion-table__table" style={{ minWidth }}>
        <caption className="label assertion-table__caption">
          {caption}
        </caption>
        {children}
      </table>
      {footer}
    </div>
  );
}

/**
 * Budgets and their result, kept apart: the Budget column is what the gate
 * enforces, a goal; Result is what a run measured. The evidence link, when
 * there is one, is a public run where the reader can check the result.
 */
export function AssertionTable({
  caption,
  rows,
  evidence,
}: {
  caption: string;
  rows: Assertion[];
  evidence?: { label: string; href: string };
}) {
  return (
    <TableFrame
      caption={caption}
      minWidth="520px"
      footer={
        evidence ? (
          <p className="meta assertion-table__evidence">
            <a
              href={evidence.href}
              className="text-link source-link assertion-table__evidence-link"
            >
              {evidence.label}
            </a>
          </p>
        ) : undefined
      }
    >
      <thead>
        <tr>
          <th scope="col" className="assertion-table__heading">
            Assertion
          </th>
          <th scope="col" className="assertion-table__heading">
            Budget
          </th>
          <th scope="col" className="assertion-table__heading">
            Result
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name}>
            <td className="assertion-table__cell assertion-table__cell--name">{row.name}</td>
            <td className="assertion-table__cell assertion-table__cell--budget">
              {row.threshold}
            </td>
            <td
              className={`assertion-table__cell assertion-table__cell--${row.measured ? "measured" : "held"}`}
            >
              {row.state}
            </td>
          </tr>
        ))}
      </tbody>
    </TableFrame>
  );
}
