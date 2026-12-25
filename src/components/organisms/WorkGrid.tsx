import { PreviewLoader } from "@/components/atoms/PreviewLoader";
import { WorkCard } from "@/components/molecules/WorkCard";
import type { FeaturedWork, WorkPreview } from "@/types/content";

/** The featured work: two to a row from md. Each card's page loads on intent. */
export function WorkGrid({ items }: { items: { work: FeaturedWork; preview?: WorkPreview }[] }) {
  return (
    <div className="work-grid">
      {/* Loads each card's whole page on intent; watches this grid. */}
      <PreviewLoader />
      {items.map(({ work, preview }) => (
        <WorkCard key={work.href} work={work} preview={preview} />
      ))}
    </div>
  );
}
