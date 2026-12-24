import { CARD_SIZE, renderStoryCard } from "@/app/_components/share-card";
import { AUTOSYNC_IMAGE } from "@/lib/content/assets";
import { AUTOTRADER_RAIL, AUTOTRADER_TITLE } from "@/lib/content/experience";
import { NAME } from "@/lib/content/profile";

export const alt = `A case study by ${NAME}`;
export const size = CARD_SIZE;
export const contentType = "image/png";

/** /autotrader's share card. */
export default function OpengraphImage() {
  return renderStoryCard({ name: AUTOTRADER_RAIL.org, headline: AUTOTRADER_TITLE, shot: AUTOSYNC_IMAGE.src });
}
