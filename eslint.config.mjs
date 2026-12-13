/**
 * Lint config: Next.js's baseline plus the stage 1 code standard.
 *
 * This is the reference config the rest of the projects copy (ProjectOS
 * 01-Engineering/coding-standards.md, "How each rule is checked"). Every rule
 * below comes from ESLint or typescript-eslint, which eslint-config-next
 * already registers, so no project needs a new dependency.
 *
 * eslint-suppressions.json held this project's old violations while the
 * standard was rolled out; it is empty now and gains no entries.
 * Size is never suppressed: a file over the cap gets its own block, at its
 * current length, with the reason beside it.
 */
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/**
 * Components never import content values: a page loads them and passes them
 * down as props. Type-only imports are fine, so this group alone allows them.
 */
const CONTENT = {
  group: ["@/lib/content", "@/lib/content/*", "@/content", "@/content/*", "**/lib/content/**"],
  allowTypeImports: true,
  message: "Components receive content as props. Load it in the page.",
};

const ORGANISMS = {
  group: ["**/organisms", "**/organisms/**"],
  message: "A lower level never imports an organism. Pass it in as a child, or move the part down.",
};

const MOLECULES = {
  group: ["**/molecules", "**/molecules/**"],
  message: "An atom never imports a molecule. Move the shared part into atoms/.",
};

/**
 * A later block replaces an earlier block's options for the same rule, so each
 * level repeats the content restriction rather than inheriting it.
 */
const restrictImports = (...patterns) => ({
  "@typescript-eslint/no-restricted-imports": ["error", { patterns }],
});

/** Files Next.js or a tool loads by their default export. */
const DEFAULT_EXPORT_FILES = [
  "src/app/**/{page,layout,not-found,global-not-found,error,global-error,loading,template,default,forbidden,unauthorized}.tsx",
  "src/app/**/{opengraph-image,twitter-image,icon,apple-icon}.{ts,tsx}",
  "src/app/**/{robots,sitemap,manifest}.ts",
  "*.config.{js,mjs,ts}",
  "lighthouserc*.{js,cjs}",
];

/** A boolean reads as a question. A bare prefix, such as `can`, is not one. */
const BOOLEAN = {
  types: ["boolean"],
  format: ["PascalCase"],
  prefix: ["is", "has", "can", "should"],
  custom: { regex: "^(is|has|can|should)?$", match: false },
};

/** Names in every TypeScript file. */
const NAMING = [
  { selector: "default", format: ["camelCase"], leadingUnderscore: "allow" },
  // Components are PascalCase functions or consts; fixed constants are UPPER_CASE.
  { selector: "function", format: ["camelCase", "PascalCase"] },
  { selector: "variable", format: ["camelCase", "PascalCase", "UPPER_CASE"], leadingUnderscore: "allow" },
  { selector: "parameter", format: ["camelCase", "PascalCase"], leadingUnderscore: "allow" },
  { selector: ["variable", "parameter"], ...BOOLEAN },
  // A destructured name comes from a prop or a hook, which is checked where it is declared.
  { selector: ["variable", "parameter"], types: ["boolean"], modifiers: ["destructured"], format: null },
  // Route segment config: Next.js reads these exact names.
  {
    selector: "variable",
    filter: { regex: "^(dynamic|dynamicParams|revalidate|fetchCache|runtime|preferredRegion|maxDuration)$", match: true },
    format: null,
  },
  { selector: "typeLike", format: ["PascalCase"] },
  // Object keys mirror data, HTML attributes and CSS; imports keep their source's name.
  { selector: ["property", "method", "import"], format: null },
];

/**
 * Component props are part of the naming standard; data keys in src/types and
 * browser API shapes are not, so the boolean prop rule applies to components.
 * A prop that mirrors an HTML attribute keeps the HTML name.
 */
const PROP_NAMING = [
  ...NAMING,
  { selector: "typeProperty", ...BOOLEAN },
  {
    selector: "typeProperty",
    types: ["boolean"],
    filter: { regex: "^(disabled|hidden|checked|selected|open|required|readOnly|multiple|muted|loop|controls)$", match: true },
    format: null,
  },
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // Code rules for all TypeScript.
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
      "no-restricted-exports": [
        "error",
        { restrictDefaultExports: { direct: true, named: true, defaultFrom: true, namedFrom: true, namespaceFrom: true } },
      ],
      "@typescript-eslint/naming-convention": ["error", ...NAMING],
    },
  },

  // Size: a component file stays within 200 lines, a function in a .ts module within 40.
  {
    files: ["src/**/*.tsx"],
    rules: { "max-lines": ["error", { max: 200, skipBlankLines: true, skipComments: true }] },
  },
  {
    files: ["src/**/*.ts"],
    ignores: ["src/lib/content/**", "src/types/**"],
    rules: {
      "max-lines-per-function": ["error", { max: 40, skipBlankLines: true, skipComments: true, IIFEs: true }],
    },
  },

  // Boolean props in components are questions too.
  { files: ["src/components/**/*.{ts,tsx}"], rules: { "@typescript-eslint/naming-convention": ["error", ...PROP_NAMING] } },

  // Levels: never import from a higher level, and never import content values.
  { files: ["src/components/atoms/**"], rules: restrictImports(CONTENT, MOLECULES, ORGANISMS) },
  { files: ["src/components/molecules/**"], rules: restrictImports(CONTENT, ORGANISMS) },
  { files: ["src/components/organisms/**"], rules: restrictImports(CONTENT) },

  // Next.js and tools require these default exports.
  { files: DEFAULT_EXPORT_FILES, rules: { "no-restricted-exports": "off" } },

  // Override default ignores of eslint-config-next. `.ua/` is the local
  // Understand-Anything knowledge graph (ProjectOS 03-AI/impact-map.md): generated, never committed.
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".ua/**"]),
]);

export default eslintConfig;
