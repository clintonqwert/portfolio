#!/usr/bin/env node
/**
 * Fail the build if a committed color pair drops below WCAG 2.2 AA.
 *
 * PRODUCT.md commits to AA "verified, not assumed". Verifying in a browser needs
 * a running server and a DOM walk; the palette is the actual source of risk, so
 * this checks the pairs directly from globals.css. It caught `faint` at 3.59:1
 * against the page surface — used for 10.5px metadata, which needs 4.5:1, not the
 * large-text 3:1.
 *
 * usage: node scripts/check-contrast.mjs
 */
import { readdirSync, readFileSync, statSync } from "node:fs";

/** OKLCH → sRGB (0-255), gamut-clipped. */
function oklchToSrgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);

  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;

  const lin = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  return lin.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    const enc = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
    return Math.round(enc * 255);
  });
}

const toLinear = (v) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = ([r, g, b]) =>
  0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

const contrast = (fg, bg) => {
  const a = luminance(fg);
  const b = luminance(bg);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

const css = readFileSync("src/app/globals.css", "utf8");

/** Tokens declared inside a given block, e.g. `@theme` or `[data-theme="dark"]`. */
function tokensIn(blockStart) {
  const from = css.indexOf(blockStart);
  if (from === -1) throw new Error(`block not found: ${blockStart}`);
  // Blocks here are flat, so the first closing brace at column 0 ends them.
  const to = css.indexOf("\n}", from);
  const body = css.slice(from, to);
  return Object.fromEntries(
    [...body.matchAll(/--color-([a-z-]+): oklch\(([^)]+)\)/g)].map(([, name, v]) => [
      name,
      oklchToSrgb(...v.trim().split(/\s+/).map(Number)),
    ]),
  );
}

const light = tokensIn("@theme {");
// Dark declares only what it overrides; anything unset falls through to light.
const dark = { ...light, ...tokensIn('[data-theme="dark"] {') };

const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

/**
 * [foreground, background, minimum].
 * 4.5 is body/small text. 3.0 applies only where the token is used exclusively
 * at ≥24px, or ≥18.66px bold — none currently are, so everything is 4.5.
 */
const PAIRS = [
  ["fg", "surface", 4.5],
  ["muted", "surface", 4.5],
  ["faint", "surface", 4.5],
  ["faint", "raised", 4.5],
  ["accent", "surface", 4.5],
  ["accent", "raised", 4.5],
  // The primary action: its text on the accent, hovered and pressed.
  ["accent-fg", "accent", 4.5],
  ["accent-fg", "accent-hover", 4.5],
  ["accent-fg", "accent-active", 4.5],
  ["pass", "raised", 4.5],
  ["signal", "raised", 4.5],
  ["rail-ink", "rail", 4.5],
  ["rail-muted", "rail", 4.5],
  // The rail's contact links take the accent under the pointer.
  ["accent", "rail", 4.5],
  ["surface", "fg", 4.5],
  // The overlay surface carries text too, all of it on the Roadmap tile: its
  // status labels (`faint` at 10px, measured 4.95:1), its summaries (`muted`)
  // and its stage names (`signal`, 2xs mono).
  ["faint", "overlay", 4.5],
  ["muted", "overlay", 4.5],
  ["signal", "overlay", 4.5],
];

let failures = 0;

/** Both themes are checked independently; dark is never inferred from light. */
for (const [themeName, tokens] of [
  ["light", light],
  ["dark", dark],
]) {
  console.log(`── ${themeName} ──`);
  for (const [fgName, bgName, need] of PAIRS) {
    const fg = tokens[fgName];
    const bg = tokens[bgName];
    if (!fg || !bg) {
      failures += 1;
      console.error(`FAIL | unknown token in pair ${fgName} on ${bgName}`);
      continue;
    }
    const ratio = contrast(fg, bg);
    const ok = ratio >= need;
    if (!ok) failures += 1;
    console.log(
      `${ok ? "PASS" : "FAIL"} | ${`${fgName} on ${bgName}`.padEnd(28)} ` +
        `${ratio.toFixed(2).padStart(5)}:1  (need ${need})  ${hex(fg)}`,
    );
  }
  console.log();
}

// ── opacity modifiers ────────────────────────────────────────────────────────
// The pairs above are token-to-token. A component writing `text-rail-muted/70`
// renders something this table never sees — which is exactly how a 3.6:1 nav
// label reached a Lighthouse run and was caught there rather than here. Any
// opacity modifier on a text colour is flagged for a human to justify.
//
// Component styles are moving from utilities to CSS files, where the same
// fade is written `color: color-mix(in oklab, var(--color-muted) 70%,
// transparent)`, so CSS is read too. Only `color` and the text fill: a border,
// a background or a shadow may be see-through, since no text is read from it.
const textOpacity = [];
const stylesheets = [];

/** Declarations of the properties `name` matches, each with its line. */
function declarations(source, name) {
  // Comments become spaces, so the line numbers still hold.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  // A declaration follows `{`, `;` or `}`, so `background-color` is never read as `color`.
  return [...code.matchAll(new RegExp(`(?<=[{;}]\\s*)(${name})\\s*:\\s*([^;{}]+)`, "g"))].map((m) => ({
    line: code.slice(0, m.index).split("\n").length,
    property: m[1],
    value: m[2].trim().replace(/\s+/g, " "),
  }));
}

/** Whether a colour is see-through: mixed with transparent, or with an alpha. */
const isFaded = (value) =>
  // `transparent` alone hides the text on purpose; mixed in, it fades it.
  /color-mix\(.*\btransparent\b/.test(value) ||
  /--alpha\(/.test(value) ||
  /\b(?:rgb|hsl|hwb|lab|lch|oklab|oklch|color)\(.*\/.*\)/.test(value) ||
  /\b(?:rgba|hsla)\(/.test(value) ||
  /#(?:[0-9a-f]{8}|[0-9a-f]{4})\b/i.test(value);

/** The text colours any stylesheet sets see-through, directly or through a custom property. */
function fadedText(sheets) {
  const properties = sheets.flatMap(({ source }) => declarations(source, "--[\\w-]+"));
  const faded = new Set(properties.filter((d) => isFaded(d.value)).map((d) => d.property));
  const usesFaded = (value) => [...value.matchAll(/var\(\s*(--[\w-]+)/g)].some(([, name]) => faded.has(name));
  // One property can pass another on, so repeat until nothing new is faded.
  for (let size = -1; size !== faded.size; ) {
    size = faded.size;
    for (const d of properties) if (usesFaded(d.value)) faded.add(d.property);
  }
  return sheets.flatMap(({ path, source }) =>
    declarations(source, "color|-webkit-text-fill-color")
      .filter((d) => isFaded(d.value) || usesFaded(d.value))
      .map((d) => `${path}:${d.line}  ${d.property}: ${d.value}`),
  );
}

(function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = `${dir}/${entry}`;
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.tsx?$/.test(entry)) {
      readFileSync(full, "utf8")
        .split("\n")
        .forEach((line, i) => {
          for (const m of line.matchAll(/text-([a-z-]+)\/(\d{1,2})\b/g)) {
            textOpacity.push(`${full}:${i + 1}  text-${m[1]}/${m[2]}`);
          }
        });
    } else if (entry.endsWith(".css")) stylesheets.push({ path: full, source: readFileSync(full, "utf8") });
  }
})("src");
textOpacity.push(...fadedText(stylesheets));

if (textOpacity.length > 0) {
  failures += textOpacity.length;
  console.error("FAIL | see-through text colour — contrast unverified:");
  for (const hit of textOpacity) console.error(`     | ${hit}`);
  console.error("     | Use a solid token, or add the computed pair to PAIRS.");
} else {
  console.log("PASS | no see-through text colours in components or CSS");
}

if (failures > 0) {
  console.error(`\nFAILED: ${failures} contrast problem(s)`);
  process.exit(1);
}
console.log("\nALL PAIRS PASS WCAG 2.2 AA IN BOTH THEMES");
