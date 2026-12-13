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
 * `&#8212;` isn't mistaken for a colour.
 *
 * usage: node scripts/check-structure.mjs
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { basename, dirname, extname } from "node:path";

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

/** Blanks what may hold a raw colour, keeping line numbers: CSS comments and the palette itself. */
function withoutPalette(path, source) {
  if (!path.endsWith(".css")) return source;
  const blank = (text) => text.replace(/[^\n]/g, " ");
  const code = source.replace(/\/\*[\s\S]*?\*\//g, blank);
  if (path !== PALETTE) return code;
  // The token blocks are flat, so the first brace at column 0 ends each one.
  return code.replace(/^(?:@theme|\[data-theme="dark"\]) \{[\s\S]*?^\}/gm, blank);
}

/** The parts of a line where a colour could be written. */
function colourSearchText(path, line) {
  return path.endsWith(".css") ? line : (line.match(STRING) ?? []).join(" ");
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
  withoutPalette(path, readFileSync(path, "utf8"))
    .split("\n")
    .forEach((line, i) => {
      const text = colourSearchText(path, line);
      for (const [raw] of [...text.matchAll(HEX), ...text.matchAll(COLOUR_FN)]) {
        problems.push(`${path}:${i + 1}: raw colour ${raw}; use a semantic token`);
      }
    });
}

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
console.log(`PASS | ${count} files under src/ are named to the standard, with no hex or colour-function value in components or stylesheets`);
console.log("\nSTRUCTURE MATCHES THE STANDARD");
