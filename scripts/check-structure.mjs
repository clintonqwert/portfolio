#!/usr/bin/env node
/**
 * Fail the build when a file name breaks the naming standard, or a component
 * carries a raw colour.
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
 * `[slug]`, `(group)`, `_private`, `@slot`.
 *
 * Colours come from semantic tokens (globals.css). A hex value inside
 * src/components is a defect; share images, which CSS variables can't reach,
 * live in src/app.
 *
 * usage: node scripts/check-structure.mjs
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

/** Files that hold a family of components used together, named after the family. */
const FAMILIES = new Set(["src/components/atoms/Icons.tsx", "src/components/molecules/Section.tsx"]);

const PASCAL = /^[A-Z][A-Za-z0-9]*$/;
const CAMEL_HOOK = /^use[A-Z][A-Za-z0-9]*$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Next.js segment folders: dynamic, catch-all, route groups, private, parallel. */
const ROUTE_SEGMENT = /^(\[{1,2}(\.\.\.)?[a-z][A-Za-z0-9]*\]{1,2}|\([a-z0-9-]+\)|_[a-z0-9-]+|@[a-z0-9-]+)$/;
const HEX = /#[0-9a-fA-F]{3,8}\b/g;

/** Every file under a folder, depth first. */
function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? [path + "/", ...walk(path)] : [path];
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
  const name = isDir ? basename(path.slice(0, -1)) : basename(path, extname(path));
  const inApp = path.startsWith("src/app/");

  if (isDir) {
    if (KEBAB.test(name) || (inApp && ROUTE_SEGMENT.test(name))) return null;
    return "folder is not kebab-case";
  }

  const ext = extname(path);
  if (ext === ".tsx" && path.startsWith("src/components/")) {
    if (!PASCAL.test(name)) return "component file is not PascalCase";
    if (FAMILIES.has(path)) return null;
    if (!exportedNames(readFileSync(path, "utf8")).has(name)) {
      return `exports no component named ${name}; rename the file, or list it in FAMILIES`;
    }
    return null;
  }
  if (CAMEL_HOOK.test(name) && (ext === ".ts" || ext === ".tsx")) return null;
  if (KEBAB.test(name)) return null;
  return "module is not kebab-case (a hook is useThing.ts)";
}

const files = walk("src");
const problems = [];

for (const path of files) {
  const why = nameProblem(path);
  if (why) problems.push(`${path}: ${why}`);
}

for (const path of files.filter((f) => f.startsWith("src/components/") && !f.endsWith("/"))) {
  readFileSync(path, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const [hex] of line.matchAll(HEX)) {
        problems.push(`${path}:${i + 1}: raw colour ${hex}; use a semantic token`);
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
console.log(`PASS | ${count} files under src/ are named to the standard, with no raw colour in components`);
console.log("\nSTRUCTURE MATCHES THE STANDARD");
