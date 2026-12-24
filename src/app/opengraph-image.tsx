import { ImageResponse } from "next/og";

import { CARD_COLORS, CARD_SIZE, CardMark } from "@/app/_components/share-card";
import { FACTS, HEADLINE, LEDE, LOCATION, NAME, ROLE_TITLE } from "@/lib/content/profile";

/**
 * The Open Graph card, generated at build time rather than shipped as a PNG.
 *
 * Every share of this site previously unfurled blank in Slack, LinkedIn and
 * iMessage. Generating it here means it can never drift from the content —
 * the name, role and facts come from the same module the page renders.
 *
 * Next reuses this for `twitter:image` given `summary_large_image`, so there is
 * no second file to keep in sync.
 */
export const runtime = "nodejs";
export const alt = `${NAME} — ${ROLE_TITLE}`;
export const size = CARD_SIZE;
export const contentType = "image/png";

const { canvas: CANVAS, ink: INK, muted: MUTED, line: LINE } = CARD_COLORS;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: CANVAS,
          padding: 64,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 26,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: INK,
            }}
          >
            {ROLE_TITLE}
          </div>
          <div
            style={{
              marginTop: 18,
              fontSize: 62,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              color: INK,
            }}
          >
            {`${NAME}.`}
          </div>
          <div
            style={{
              marginTop: 22,
              fontSize: 31,
              lineHeight: 1.35,
              color: MUTED,
              maxWidth: 940,
            }}
          >
            {/* The headline and lede together: one sentence split across two
                lines on the page, and the lede alone starts mid-thought. The
                role title is the card's own line above. */}
            {`${HEADLINE} ${LEDE}`}
          </div>
        </div>
          <CardMark />
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ height: 1, backgroundColor: LINE }} />
          <div
            style={{
              marginTop: 22,
              display: "flex",
              fontSize: 23,
              color: MUTED,
            }}
          >
            {/* The two facts a recruiter screens hardest on; the full four are
                on the page itself, where there is room for them. */}
            {[LOCATION, FACTS[3]].join("   ·   ")}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
