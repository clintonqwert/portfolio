#!/usr/bin/env node
/**
 * Fail the build when a file name breaks the naming standard, or a component
 * or its stylesheet carries a raw colour.
 *
 * ESLint checks what is inside a file; it can't see the file's own name. The
 * standard (ProjectOS 01-Engineering/coding-standards.md, "Naming") is:
 *
 *   component file   PascalCase, named after the component it exports
 *   family file      PascalCase, named after the family (listed in FAMILIES)
 *   hook file        camelCase, named after the hook (useThing.ts)
 *   anything else    kebab-case: modules, CSS, folders
 *
 * Next.js route files and folders keep the framework's names: `page.tsx`,
 * `[slug]`, `(group)`, `(.)intercepted`, `_private`, `@slot`. A name is tested
 * up to its first dot, so `global.d.ts` is `global`.
 *
 * The files are the ones git would commit: tracked, or new and not ignored.
 * A Finder `.DS_Store` is ignored, so it can't fail a local build.
 *
 * Colours come from semantic tokens. A hex value or a colour function with
 * literal numbers is a defect inside src/components, and in any stylesheet
 * but globals.css, whose token blocks are where the values live (the rest of
 * that file is searched). Share images, which CSS variables can't reach, are
 * .tsx files in src/app. In .ts and .tsx
 * files only string literals are searched, so JSX text such as `PR #412` or
 * `&#8212;` isn't mistaken for a colour. In a stylesheet only declaration
 * values are, so an `#id` selector or `url(#fade)` isn't either, and a named
 * colour such as `black` counts there too.
 *
 * A class in markup is one a stylesheet defines, or a utility that only places
 * the element: ./structure/classes.mjs has the rule and what it can't see.
 *
 * usage: node scripts/check-structure.mjs
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, extname } from "node:path";

import { classProblems, definedClasses } from "./structure/classes.mjs";

/** Files that hold a family of components used together, named after the family. */
const FAMILIES = new Set(["src/components/atoms/Icons.tsx", "src/components/molecules/Section.tsx"]);

/** The one stylesheet that defines colours; its token blocks are exempt. */
const PALETTE = "src/app/globals.css";

const PASCAL = /^[A-Z][A-Za-z0-9]*$/;
const CAMEL_HOOK = /^use[A-Z][A-Za-z0-9]*$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Next.js segment folders: dynamic, catch-all, groups, intercepting, private, parallel. */
const ROUTE_SEGMENT =
  /^(\[{1,2}(\.\.\.)?[a-z][A-Za-z0-9]*\]{1,2}|\([a-z0-9-]+\)|(\(\.{1,3}\)|\(\.\.\)\(\.\.\))[a-z0-9-]+|_[a-z0-9-]+|@[a-z0-9-]+)$/;
/** A hex colour: 3, 4, 6 or 8 digits, and not an HTML entity such as `&#8212;`. */
const HEX = /(?<!&)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z])/g;
/** A colour function with a literal number, such as `rgb(255 0 0)`; `var()` inside one is fine. */
const COLOUR_FN = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(\s*[\d.][^)]*\)/g;
/** `color(display-p3 1 0 0)`: the colour space comes before the numbers. */
const COLOUR_SPACE_FN = /\bcolor\(\s*[a-z][a-z0-9-]*\s+[-+.\d][^)]*\)/g;
/** CSS's named colours. `transparent`, `currentColor` and system colours are not raw values. */
const NAMED = new RegExp(
  `(?<![\\w-])(?:${`
  aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood
  cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray
  darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen
  darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue
  firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew
  hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan
  lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray
  lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue
  mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred
  midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid
  palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple
  rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue
  slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white
  whitesmoke yellow yellowgreen`
    .trim()
    .split(/\s+/)
    .join("|")})(?![\\w-])`,
  "gi",
);
/** Properties that take a colour, so a grid area or an animation named `tan` isn't one. */
const TAKES_COLOUR = /^(?:--|(?:-webkit-)?(?:.*color$|background|border|outline|box-shadow|text-|fill$|stroke$|mask|filter|backdrop-filter|column-rule))/;
/** The contents of a quoted or template string on one line. */
const STRING = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g;

/** The files git would commit under src/, plus each folder that holds them. */
function listSource() {
  const out = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z", "src"], {
    encoding: "utf8",
  });
  const files = out.split("\0").filter((f) => f && existsSync(f));
  const dirs = new Set();
  for (const f of files) {
    for (let d = dirname(f); d !== "." && d !== "src" && !dirs.has(d + "/"); d = dirname(d)) dirs.add(d + "/");
  }
  return [...dirs, ...files];
}

/** Where a raw colour is a defect: every component, and every stylesheet. */
const isColourChecked = (path) => !path.endsWith("/") && (path.startsWith("src/components/") || path.endsWith(".css"));

/** The same text with everything but the line breaks blanked, so positions still hold. */
const blank = (text) => text.replace(/[^\n]/g, " ");

/** Raw colours in a stylesheet's declarations, each with its line. */
function coloursInCss(path, source) {
  let code = source.replace(/\/\*[\s\S]*?\*\//g, blank);
  // The token blocks are flat, so the first brace at column 0 ends each one.
  if (path === PALETTE) code = code.replace(/^(?:@theme|\[data-theme="dark"\]) \{[\s\S]*?^\}/gm, blank);
  // A url() or a string holds a name, never a colour this page paints.
  code = code.replace(/url\((?:"[^"]*"|'[^']*'|[^)]*)\)|"[^"\n]*"|'[^'\n]*'/g, blank);

  const hits = [];
  // Whole declarations, not lines: a value can run over several.
  for (const m of code.matchAll(/(?<=[{;}]\s*)([-\w]+)\s*:([^;{}]+)(?=[;}])/g)) {
    const [, property, value] = m;
    const start = m.index + m[0].length - value.length;
    for (const pattern of [HEX, COLOUR_FN, COLOUR_SPACE_FN, ...(TAKES_COLOUR.test(property) ? [NAMED] : [])]) {
      for (const hit of value.matchAll(pattern)) {
        hits.push({ line: code.slice(0, start + hit.index).split("\n").length, raw: hit[0].replace(/\s+/g, " ") });
      }
    }
  }
  return hits;
}

/** Raw colours in a component's string literals, each with its line. */
function coloursInScript(source) {
  return source.split("\n").flatMap((line, i) => {
    const text = (line.match(STRING) ?? []).join(" ");
    return [HEX, COLOUR_FN, COLOUR_SPACE_FN].flatMap((p) => [...text.matchAll(p)].map(([raw]) => ({ line: i + 1, raw })));
  });
}

/** Names a module exports as functions, consts or classes. */
function exportedNames(source) {
  return new Set(
    [...source.matchAll(/^export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/gm)].map(([, n]) => n),
  );
}

/** Why a path breaks the naming standard, or null. */
function nameProblem(path) {
  const isDir = path.endsWith("/");
  const name = isDir ? basename(path.slice(0, -1)) : basename(path).split(".")[0];
  const inApp = path.startsWith("src/app/");

  if (isDir) {
    if (KEBAB.test(name) || (inApp && ROUTE_SEGMENT.test(name))) return null;
    return "folder is not kebab-case";
  }

  const ext = extname(path);
  if (CAMEL_HOOK.test(name) && (ext === ".ts" || ext === ".tsx")) return null;
  if (ext === ".tsx" && path.startsWith("src/components/")) {
    if (!PASCAL.test(name)) return "component file is not PascalCase";
    if (FAMILIES.has(path)) return null;
    if (!exportedNames(readFileSync(path, "utf8")).has(name)) {
      return `exports no component named ${name}; rename the file, or list it in FAMILIES`;
    }
    return null;
  }
  if (KEBAB.test(name)) return null;
  return "module is not kebab-case (a hook is useThing.ts)";
}

const files = listSource();
const problems = [];

for (const path of files) {
  const why = nameProblem(path);
  if (why) problems.push(`${path}: ${why}`);
}

for (const path of files.filter(isColourChecked)) {
  const source = readFileSync(path, "utf8");
  for (const { line, raw } of path.endsWith(".css") ? coloursInCss(path, source) : coloursInScript(source)) {
    problems.push(`${path}:${line}: raw colour ${raw}; use a semantic token`);
  }
}

const defined = definedClasses(files.filter((f) => f.endsWith(".css")).map((f) => readFileSync(f, "utf8")));
/** Share images set their styles inline, where CSS can't reach, so their strings aren't classes. */
const isShareImage = (f) => f.endsWith("/opengraph-image.tsx") || f === "src/app/_components/share-card.tsx";
const isMarkup = (f) => /^src\/components\/.*\.tsx?$/.test(f) || (/^src\/app\/.*\.tsx$/.test(f) && !isShareImage(f));
for (const path of files.filter(isMarkup)) problems.push(...classProblems(path, readFileSync(path, "utf8"), defined));

for (const family of FAMILIES) {
  if (!files.includes(family)) problems.push(`${family}: listed in FAMILIES but missing`);
}

if (problems.length > 0) {
  console.error("FAIL | structure:");
  for (const line of problems) console.error(`     | ${line}`);
  console.error(`\nFAILED: ${problems.length} structure problem(s)`);
  process.exit(1);
}
const count = files.filter((f) => !f.endsWith("/")).length;
console.log(`PASS | ${count} files under src/ are named to the standard, with no raw colour in components or stylesheets, and only named classes and placement utilities in markup`);
console.log("\nSTRUCTURE MATCHES THE STANDARD");
