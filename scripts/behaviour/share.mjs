/** Every route: a share image that is linked, served at the card's size, and not missing its screenshot. */
import { check, open, ROUTES } from "./harness.mjs";

/**
 * The card as a reader's app would fetch it, from the build under test. The tags
 * are read from the HTML as served: most of those apps run no script, and React
 * puts back a tag that the HTML lacks.
 */
const readCard = async (route) => {
  const html = await fetch(route).then((res) => res.text());
  const served = new DOMParser().parseFromString(html, "text/html");
  const url = (selector) => {
    const content = served.querySelector(selector)?.getAttribute("content");
    // The tag names the live site: ask this server for the same path.
    return content ? new URL(content).pathname + new URL(content).search : null;
  };
  const og = url('meta[property="og:image"]');
  const isSame = og === url('meta[name="twitter:image"]');
  const hasShot = served.querySelector(".page-hero__media img") !== null;
  if (!og) return { og, isSame, hasShot };
  const res = await fetch(og);
  const answer = `${res.status} ${res.headers.get("content-type")}`;
  if (answer !== "200 image/png") return { og, isSame, hasShot, answer };
  const bitmap = await createImageBitmap(await res.blob());
  const { width, height } = bitmap;
  const ctx = new OffscreenCanvas(width, height).getContext("2d");
  ctx.drawImage(bitmap, 0, 0);
  // The screenshot's half. A missing one leaves paper and a hairline there.
  const { data } = ctx.getImageData(width * 0.6, 0, width * 0.4, height);
  const colours = new Set();
  for (let i = 0; i < data.length; i += 4) colours.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
  return { og, isSame, hasShot, answer, size: `${width}x${height}`, colours: colours.size };
};

/**
 * The pages whose hero, and so whose card, shows a screenshot. Written out, so a
 * renamed class can't leave the card's screenshot unchecked without a failure.
 */
const SHOT_ROUTES = ["/autotrader", "/work/driftpilot", "/work/riflessi", "/work/tadvantage", "/work/mygarage"];

/** A drawn screenshot has thousands of colours; paper and a hairline have a few. */
const DRAWN = 200;

export async function run() {
  const page = await open(ROUTES[0], { width: 1440, height: 900 });
  for (const route of ROUTES) {
    const card = await page.evaluate(readCard, route);
    check(
      card.isSame && card.answer === "200 image/png" && card.size === "1200x630",
      `${route} shares with a picture (${card.og ? `${card.answer}, ${card.size ?? "no size"}` : "no og:image"}${card.isSame ? "" : ", twitter:image differs"})`,
    );
    const isListed = SHOT_ROUTES.includes(route);
    if (isListed) check(card.colours > DRAWN, `${route} share card shows its screenshot (${card.colours ?? 0} colours there)`);
    if (card.hasShot !== isListed) check(false, `${route} ${card.hasShot ? "has a hero screenshot; add it to" : "has no hero screenshot, or its class changed; it is in"} SHOT_ROUTES`);
  }
  await page.close();
}
