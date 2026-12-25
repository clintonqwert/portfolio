import { StatusMark } from "@/components/atoms/StatusMark";
import type { DirectionStage } from "@/types/content";

/** The studio's three stages, in order: side by side from lg, stacked below. */
export function DirectionList({ stages }: { stages: DirectionStage[] }) {
  return (
    <ol className="ruled-list direction-list">
      {stages.map((stage, i) => (
        <li
          key={stage.name}
          className="rise ruled-row direction-list__stage"
          style={{ "--i": i } as React.CSSProperties}
        >
          <p className="direction-list__project">
            {String(i + 1).padStart(2, "0")} · {stage.project}
          </p>
          <h3 className="display-tight direction-list__name">{stage.name}</h3>
          <StatusMark isFilled={stage.done} label={stage.statusLabel} className="mt-2" />
          <p className="body-relaxed direction-list__summary">{stage.summary}</p>
          <p className="direction-list__source">
            <a href={stage.source.href} className="text-link source-link">
              {stage.source.label}
            </a>
          </p>
        </li>
      ))}
    </ol>
  );
}
