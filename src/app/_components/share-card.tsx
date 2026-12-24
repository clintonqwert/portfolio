import { readFileSync } from "node:fs";
import { join } from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import { NAME } from "@/lib/content/profile";

/**
 * What every share card has in common, and the card for a page with a story of
 * its own. Each card is generated at build time from the content its page
 * renders, so the two can never drift apart.
 *
 * Colours are literal hex, which is a defect anywhere else in this codebase.
 * Satori resolves neither CSS custom properties nor `oklch()`, so these are the
 * sRGB values of the light theme's --color-surface, --color-fg, --color-muted
 * and --color-line. The cards carry no accent: they have no action to mark. If
 * the palette moves, these move with it —
 * they did not when it went monochrome, and the card stayed navy and teal
 * until 2026-09-26, when the brand mark joined it and would have clashed.
 */
export const CARD_COLORS = { canvas: "#ffffff", ink: "#0f0f0f", muted: "#5d5d5d", line: "#bebebe" } as const;

export const CARD_SIZE = { width: 1200, height: 630 };

const SHOT_SIZE = { width: 640, height: 566 };

// Cards are prerendered, so files are read at build time and nothing is fetched.
const readPublic = (path: string) => readFileSync(join(process.cwd(), "public", path));
const toPngUrl = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`;

/**
 * A screenshot cropped to its top left, where a page's identity is. Converted,
 * because the screenshots are WebP and Satori leaves a WebP out without an error.
 */
async function cropShot(path: string): Promise<string> {
  const png = await sharp(readPublic(path)).resize({ ...SHOT_SIZE, position: "left top" }).png().toBuffer();
  return toPngUrl(png);
}

/** The negative-space CR from the brand sheet (public/brand). */
export function CardMark() {
  // eslint-disable-next-line @next/next/no-img-element -- Satori draws plain images, not next/image
  return <img src={toPngUrl(readPublic("brand/cr-mark.png"))} width={120} height={101} alt="" />;
}

interface StoryCardInput {
  /** The project or employer. */
  name: string;
  /** The page's own headline. */
  headline: string;
  /** Path under public/ of the page's screenshot. Without one, the headline takes the width. */
  shot?: string;
}

/** A page's card: its name and headline, beside the screenshot its hero shows. */
export async function renderStoryCard({ name, headline, shot }: StoryCardInput): Promise<ImageResponse> {
  const { canvas, ink, muted, line } = CARD_COLORS;
  const shotUrl = shot ? await cropShot(shot) : undefined;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", backgroundColor: canvas }}>
        <div
          style={{
            width: shot ? 560 : 1100,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 40px 64px 64px",
          }}
        >
          <CardMark />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 28, color: muted }}>{name}</div>
            <div
              style={{
                marginTop: 14,
                fontSize: shot ? 46 : 68,
                fontWeight: 700,
                lineHeight: 1.12,
                letterSpacing: -1.2,
                color: ink,
              }}
            >
              {`${headline}.`}
            </div>
          </div>
          <div style={{ fontSize: 23, color: muted }}>{NAME}</div>
        </div>
        {/* It runs off the card's right and bottom edges. */}
        {shotUrl ? (
          <div style={{ width: SHOT_SIZE.width, display: "flex", paddingTop: 64 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori draws plain images, not next/image */}
            <img
              src={shotUrl}
              width={SHOT_SIZE.width}
              height={SHOT_SIZE.height}
              alt=""
              style={{ borderTop: `1px solid ${line}`, borderLeft: `1px solid ${line}` }}
            />
          </div>
        ) : null}
      </div>
    ),
    CARD_SIZE,
  );
}
