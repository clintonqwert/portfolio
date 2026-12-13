# clintonramonida — portfolio

Engineering portfolio for Clinton Jay Ramonida, live at
[clintonramonida.ca](https://clintonramonida.ca). Built to the ProjectOS
standard: the same stack and layering as
[`driftpilot-site`](https://github.com/clintonqwert/driftpilot-site) and
[`riflessiautocare`](https://github.com/clintonqwert/riflessiautocare), held to
Driftpilot's performance budget.

**Release:** v2.1.0. See the [release notes](RELEASE-NOTES.md).

## Run it

```sh
nvm use            # Node 22, pinned in .nvmrc
npm install
cp .env.example .env.local
npm run dev
```

| Script | Does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Claims, token, logo and contrast checks, then production build |
| `npm run typecheck` | `next typegen` then `tsc --noEmit` |
| `npm run lint` | ESLint, `next/core-web-vitals` + TypeScript |
| `npm run check:claims` | Scans the content layer for retired claims |
| `npm run check:contrast` | WCAG 2.2 AA on both palettes, plus opacity modifiers |
| `npm run check:overflow` | Silent clipping, unreachable fixed panels and sideways scroll, ten viewports (three at a 20px default font); needs a server |
| `npm run check:behaviour` | Landing actions, nothing fetched at rest, the work cards and their pan; unique ids; scroll cue, chapter bar, reduced motion and focus inside ink blocks; needs a server |
| `npm run check:logos` | Skill logos match the generator and the skill list |
| `npm run gen:logos` | Regenerate `src/lib/logos.ts` from simple-icons |

`NEXT_PUBLIC_SITE_URL` is required. `src/lib/seo.ts` throws without it in
production rather than emitting wrong canonical URLs silently.

## Architecture

Routes compose, components present, content comes from typed accessors — see
ProjectOS `01-Engineering/coding-standards.md`.

```
src/app/              Routes. Metadata and layout only, no markup that belongs in a component.
src/components/
  layout/             Site chrome — rail, page hero, scroll cue, chapter bar, page close
  home/               Homepage-specific sections
  case-study/         Case-study-only sections — stack list, measured figures
  shared/             Cross-page fragments — chapters, tables, screenshots, JSON-LD
  ui/                 Primitives and class recipes
src/lib/content/      Typed async accessors. The only place facts live.
src/lib/seo.ts        Central metadata and JSON-LD builders
src/lib/design-tokens.ts  Mirrors the tokens in src/app/globals.css
src/types/content.ts  The contract between content and presentation
```

Every route is statically prerendered. There is no runtime database and no
client-side data fetching.

### Layout

The rail carries the profile — avatar, name, role, location, theme toggle — at
top-left, then navigation, then availability, the résumé download and the
contacts. Its labels are capitals, and the page you are on is an ink pill
with its number. Every page sits beside it in `<main>`, which takes the
scroll at ≥1024px so the rail never moves.

The portrait is always square, with the theme toggle directly under it:
full width on a tall screen (from 58rem), the role under it and the
toggle beside the role; a 64px avatar on a shorter one, the toggle under it
and the role beside both. The footer has the availability (a status label
and the roles), the résumé and the contacts, centred under it. The résumé download is in
the accent everywhere on the site, and the contacts are the same four icon
buttons everywhere: email, GitHub, LinkedIn and the DriftPilot mark.

The wordmark (`Wordmark`: the CR mark, `public/brand/cr-mark.png`, and the
name beside it on two lines, "Clinton Jay / Ramonida.") heads the rail, the
phone bar and the menu's bar, and links home. The mark is drawn from tokens
in both themes, the rail's ink with the letters cut through to the rail,
through a mask derived from the PNG (`cr-mark-mask.png`), so the dark theme is
never the light one inverted. Under it in the bars is the breadcrumb, flush with the mark. The name
and every hero title end on a full stop, drawn rather than written into the
content.

Below 1024px the rail becomes a sticky bar in the page's gutter: the wordmark,
with the breadcrumb under it (the pages drop their own below 1024px), and a
**Menu** button. Menu opens the rail's own list as a full-screen sheet (a
modal `<dialog>`, so focus stays in it and Esc closes it) with 38px rows,
so the whole menu fits a 375×800 screen,
the portrait, role and an icon-only theme toggle at the top, and the résumé
and contacts at the foot. On the overview the hero opens with a profile card
(portrait, role title, "Open to work | Metro Vancouver" on one line with
the roles under it, icon links, résumé), centred on a phone and in a row on
a tablet, and the skills strip is its rule. The bar has the name, so the
card leaves it out, and the headline says what the work is rather than
repeating the title. The menu's contacts are the same icon buttons.

On a phone or a tablet every page's first line sits 40px under the bar (the
hero centres only from lg). On a phone, heroes are only
as tall as their content, and there is no scroll cue; nor is there in a
window of a tablet's width shorter than any tablet (md to xl, under 48rem
tall). On a tablet the cue stays, and a hero with a shot fits one screen: the
shot takes the height left, cropped from its top, never taller than its
picture, and goes under 8rem. On a tablet on its side
(lg to xl, landscape) the text and a square shot sit side by side over the
facts box, the text a size smaller (the `tabland` variant).
The overview tightens its spacing on desktop windows under 52rem tall (the
`short` variant).

### The landing page

`/` is a landing page that scrolls (v2, 2026-10-31). Its hero answers on the
first screen: the headline, what Clinton builds, the proof line, two actions
(see the work, download the résumé), four proof points that each link to the
page owning the fact, and the skills strip. Then numbered chapters: **Selected
work** (four cards named by the capability each proves), **How I work**,
**Experience**, **What's next, and what's still missing** (the roadmap's stages
and the open gaps), and **Start a conversation**, the page's one ink block.

Chrome shares two small modules: `src/components/ui/icons.tsx` (the stroke
icons and the filled marks) and `src/components/ui/recipes.ts` (the hairline control, its label
and the transition timing), so a control is styled in one place.

A work card shows its live page through a window onto a whole-page capture
that pans down while the card is hovered or focused, a scroll preview of the
site; the whole page loads only on that intent. On a phone the cards stack,
and each page pans down and back on its own while its card is on screen,
with a Pause button, as the Riflessi recording has (ShotPan; with Save-Data
or reduced motion, the window stays on the page's top and no whole page is
fetched). A case study's tall capture does the same below lg, through a
16:10 window that is there in the first paint, so nothing moves when the
page's script arrives. Riflessi's card plays its scroll recording instead, and the AI
card shows the five roles. `check:behaviour` holds the actions, the
nothing-at-rest promise, the card links and heights, and the pan.

The accent (signal orange) appears on the primary action (the résumé download,
wherever it appears), the one key figure, link hover and the availability dot,
and nowhere else (PRODUCT.md principle 5).

v1's overview was a one-screen dashboard deck of tiles. Project OS keeps it as
a template, with its source and its measurements, in
`06-Templates/dashboard-deck`.

Every breakpoint is rem — Tailwind's own, which the CSS reads through
`theme(--breakpoint-*)` — so a reader who has raised their default font
reaches each layout later: at 20px the rail and the two-up cards start at
1280px. When the old deck's grid was switched on at a px 1024 instead, that
reader got a 12-column grid at 1100px under a page Tailwind had stacked.
`check:overflow` measures three viewports at a 20px default for that reason. The few
breakpoints script needs (an image's `sizes`, a `matchMedia`) are mirrored in
`design-tokens.ts`, and `check:tokens` holds them to Tailwind's.

### Secondary pages

Everything the landing links to — `/work/[slug]`, `/autotrader`, `/standard`,
`/history`, `/roadmap` — is a document built from the same parts as the
landing. The rail stays fixed beside all of them, and `<main>` takes the
scroll at ≥1024px, so the frame never moves.

Each page is a **hero** that fills the first viewport (kicker with the rail's
index chip, headline, lede, a ruled title block of facts and links, and a
screenshot when a real one exists), then numbered **chapters** with a sticky
head, then a **close** that offers the next page in rail order. A passage can
carry a screenshot `figure`, shown inside the chapter it is evidence for and
linked to the page it was captured from. Case studies
add a parts-list Stack chapter and an inverted Measured chapter for their
figures. Chapters keep the author's order; a page never grows a section its
content does not have.

The hero headline is set in capitals at a medium weight, its words rising
in turn. A hero that fits its viewport reads as a finished page, so a
**scroll cue** — a thread with dots dropping down it, both after
architech-template.webflow.io — sits at the fold until the reader starts
scrolling. At ≥1024px a **chapter
bar** slides in once the hero has gone, naming the current chapter with a
scroll-timeline progress line. Both are small IntersectionObserver clients;
every other motion is CSS — scroll-driven where it tracks reading, off under
`prefers-reduced-motion`, and never gating content that is otherwise
visible.

### CSS conventions

Four class families, documented in full at the top of `src/app/globals.css`
(tokens, base, the components), with the pages' layer in
`src/app/article.css`, imported from it:
**surface** (`.panel` `.chip` `.rail` `.work-shot-frame`), **layout** (`.flow`
`.datagrid` `.marquee` `.sheet` `.hero` `.titleblock` `.chapter`
`.flowchart`), **type role** (`.display` `.label` `.meta`
`.figure-value` `.figure-label`) and **media** (`.portrait`).

A type role never sets colour — the same `.label` is ink in a chapter head and
faint in a figure — so colour stays a utility at the call site. A hyphen means
"part of" (`.marquee-track`), never "variant of".

Everything on a rhythm uses the scale. Arbitrary values are for genuine
one-offs only and carry a comment saying why.

### Spacing

Tailwind's scale on a 4px base unit (`--spacing`), so `p-2` is 8px and `gap-3`
is 12px.

There used to be a second scale named `--space-1` … `--space-8`. It looked like
the design system but no utility could reach it — `--space-*` is not a Tailwind
namespace — so `p-3` never meant `--space-4`, and components wrote `p-[12px]`
instead. That is where most of 238 arbitrary values came from. A token the
framework cannot see is worse than no token, so there is one scale now.

One rule that is not a rhythm choice: the rail's contact links carry `py-2`
because anything less puts their touch target under the 24px WCAG 2.2 minimum.
A scale sweep took them to 4px once and only Lighthouse noticed.

### Prose is one column

Chapter prose (`.flow`) is one measured column at 17px, never CSS
multi-column. Detail pages once flowed prose into columns to avoid scrolling,
and column balance fills whatever height it is given — so every short case
study became three-line columns over a third of a screen of blank panel.

Fit is measured, not assumed: every route is checked at ten viewports for
silently clipped `overflow:hidden` boxes, unreachable fixed panels and
horizontal overflow.

### The marquee

`.marquee-track` renders the skill list twice and translates by exactly `-50%`,
which is what makes the loop seamless. The duplicate is `aria-hidden`, so a
screen reader hears the list once. Motion pauses on hover **and** on
`focus-within`, so a keyboard user can stop it to read. Under
`prefers-reduced-motion` the animation is removed and the strip becomes an
ordinary horizontal scroller — the content stays reachable rather than
disappearing with the motion.

### Themes

Light and dark, toggled from the rail and stored in `localStorage`, defaulting to
`prefers-color-scheme`. An inline script in `<head>` applies the theme before
first paint, so there is no flash. Dark is a separate palette rather than an
inversion, and `npm run check:contrast` verifies both themes independently.

### Deliberately absent

No CMS, no client-state library, no data-fetching library, no component library,
no contact form. ProjectOS lists the first four as absent by decision; the form is
absent because there is no CRM webhook to deliver to, so a `mailto:` is the honest
primitive. Adding any of them needs a written operating need.

## The claims guard

`npm run check:claims` fails the build if the content layer reintroduces a claim
that was retired in September 2026 — "multi-tenant", "conversational AI", "no test
runner" and the pre-#54 lead wording, "production" applied to the two live sites, Riflessi
described as client or contract work, or the pipeline described as enforced at the
tool level.

Each was removed because the repositories did not support it. A wrong claim on a
portfolio is worse than a missing one: it is the thing an interviewer probes. The
guard runs before every build and in CI.

A line may quote a retired claim in order to warn against it — that is forgiven
only when the same line, or the one above it, carries an explicit warning cue.

## Measured, not asserted

First real Lighthouse run, 2026-09-20, median of three against a production
build on localhost:

| | `/` | `/work/driftpilot` | Budget |
|---|---|---|---|
| Performance | 1.00 | 1.00 | ≥ 0.95 |
| Accessibility | 1.00 | 1.00 | ≥ 0.98 |
| SEO | 1.00 | 1.00 | ≥ 0.95 |
| Best practices | 0.96 | 0.96 | ≥ 0.90 |
| LCP | 537 ms | 539 ms | < 1500 ms |
| CLS | 0.000 | 0.000 | < 0.05 |
| TBT | 0 ms | 0 ms | < 150 ms |
| Script transfer | 158.0 kB | — | < 260 kB |

The first run **failed**: accessibility came in at 0.92 / 0.91 against the
asserted 0.98. Three defects, all now fixed — see the commit. This is lab data
on localhost; Speed Insights collects field data from the live site.

## Performance budget

`lighthouserc.json` carries the ProjectOS budget: performance ≥ 0.95,
accessibility ≥ 0.98, SEO ≥ 0.95, best practices ≥ 0.90, LCP < 1500 ms,
CLS < 0.05, TBT < 150 ms, script < 260 kB. It runs in CI against a production
build, three runs a page, each budget held against the best of the three
(LHCI's default aggregation).

`lighthouserc.mobile.json` runs `/`, `/work/riflessi` and `/roadmap` under
Lighthouse's default mobile emulation (slow 4G, 4× CPU), since every run was
desktop until the first mobile one found three accessibility failures. Every
page: accessibility ≥ 0.98, SEO ≥ 0.95, best practices ≥ 0.90, CLS < 0.05,
TBT < 200 ms, performance ≥ 0.95. LCP < 1300 ms on `/` and < 1700 ms on the
rest. The LCP limits sit about 20% above what CI measured on 2026-12-12 with
Lighthouse 13.8 — 1.06 s on `/`, 0.9 s and 1.4 s on the other two — to catch a
slide without failing on runner noise. Measure again when Lighthouse changes
version: 12.1 put the same `/` at 3.4 s.

Fonts are self-hosted through `next/font`, which removes the only third-party
request and reserves metrics so swapping in the real face causes no layout shift.
