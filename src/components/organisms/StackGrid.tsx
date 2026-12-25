import type { StackGroup } from "@/types/content";

/** Tool groups: the group's name, then everything in it, one ruled row each. */
export function StackGrid({ groups }: { groups: StackGroup[] }) {
  return (
    <dl className="ruled-list">
      {groups.map((group, i) => (
        <div
          key={group.name}
          className="rise ruled-row stack-grid__row"
          style={{ "--i": Math.min(i, 3) } as React.CSSProperties}
        >
          <dt className="display-tight stack-grid__name">{group.name}</dt>
          <dd className="body-relaxed stack-grid__items">{group.items}</dd>
        </div>
      ))}
    </dl>
  );
}
