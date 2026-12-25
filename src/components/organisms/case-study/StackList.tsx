/**
 * The stack as a drawing's parts list: one item to a ruled line, numbered in
 * the order the case study declares them. Set large, because on a page about
 * how something was built the list of what it was built from is content, not
 * a footnote in ten-pixel mono.
 */
export function StackList({ items }: { items: string[] }) {
  return (
    <ol className="ruled-list stack-list">
      {items.map((item, i) => (
        <li
          key={item}
          className="rise ruled-row stack-list__item"
          style={{ "--i": i % 4 } as React.CSSProperties}
        >
          <span className="display-tight stack-list__name">
            {item}
          </span>
          <span className="meta stack-list__number">{String(i + 1).padStart(2, "0")}</span>
        </li>
      ))}
    </ol>
  );
}
