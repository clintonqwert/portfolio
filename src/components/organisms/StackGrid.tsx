import type { StackGroup } from "@/types/content";

/** Tool groups: the group's name, then everything in it, one ruled row each. */
export function StackGrid({ groups }: { groups: StackGroup[] }) {
  return (
    <dl className="border-t border-line-strong">
      {groups.map((group, i) => (
        <div
          key={group.name}
          className="rise grid gap-x-8 gap-y-1 border-b border-line py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)]"
          style={{ "--i": Math.min(i, 3) } as React.CSSProperties}
        >
          <dt className="display-tight text-lg leading-snug text-fg">{group.name}</dt>
          <dd className="text-base leading-relaxed text-muted">{group.items}</dd>
        </div>
      ))}
    </dl>
  );
}
