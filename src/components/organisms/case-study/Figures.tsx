import type { Stat } from "@/types/content";

/**
 * The measured figures, set as large as the argument needs them.
 *
 * Laid out as a ruled sheet — value, what it measures, the qualifier — rather
 * than the big-number-small-label decoration row PRODUCT.md rules out: every
 * cell carries its own detail, and the row under the grid says where to check
 * all of them. Rendered inside an ink chapter, so every line is `surface`.
 *
 * Value size follows the cell, not the viewport (`cqi`): "205k → 96k" is ten
 * mono characters and has to fit a 160px cell at 1024 as well as a 300px one
 * at 1440, which no single viewport-based clamp managed both of.
 */
export function Figures({
  stats,
  verify,
  note,
}: {
  stats: Stat[];
  /** Where the figures can be checked — repository first, then the live site. */
  verify: { label: string; href: string }[];
  /** A caveat that belongs beside the numbers, not under a separate heading. */
  note?: string;
}) {
  return (
    <div>
      <dl className="figures__grid">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="rise figures__cell"
            style={{ "--i": i % 2 } as React.CSSProperties}
          >
            {/* Term before value in the markup, which is the order a screen
                reader wants; column-reverse shows the value first without
                changing what is read. */}
            <dt>
              <span className="figures__label">{stat.label}</span>
              {stat.detail ? (
                <span className="figures__detail">{stat.detail}</span>
              ) : null}
            </dt>
            <dd className="figure-value figures__value">{stat.value}</dd>
          </div>
        ))}
      </dl>

      {note ? (
        <p className="figures__note">{note}</p>
      ) : null}

      {verify.length > 0 ? (
        <p className="meta figures__verify">
          <span className="label">Check these against</span>
          {verify.map((v) => (
            <a
              key={v.href}
              href={v.href}
              className="text-link figures__verify-link"
            >
              {v.label}
              <span aria-hidden="true"> ↗</span>
            </a>
          ))}
        </p>
      ) : null}
    </div>
  );
}
