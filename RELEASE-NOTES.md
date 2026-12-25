# Release notes

Each release is tagged `vX.Y.Z` on `main` and published as a GitHub release,
the same way as `driftpilot-site`. Milestones are listed under the release that
shipped them, newest first.

- **Numbering** follows SemVer as it applies to a website: a patch for fixes,
  copy and docs; a minor for new capability, such as a new page or a new check;
  a major for a redesign or a change in what the site is for.
- **`package.json`** carries the latest release's version.
- **The version bump and its notes** go through a normal pull request. The tag
  and the GitHub release are created only after the owner merges it, on that
  merge commit, with the release's section below as the release notes.

## Unreleased

- **Colour tokens use the names every project shares.** `canvas` is now
  `surface`, `panel` is `raised`, `sunk` is `overlay`, `ink` is `fg` and `rule`
  is `line-strong`, with the same values. The accent gained its own hover,
  pressed and text tokens. Classes that several components share moved to
  `src/styles/shared/`, and two that nothing used are gone. The pages look the
  same.
- **`check:contrast` and `check:structure` read stylesheets**, so a see-through
  text colour or a raw colour fails there too. `scripts/compare-styles.mjs`
  compares two builds and reports anything a reader would see change.
- **Atoms use named classes.** Each has its own stylesheet in
  `src/styles/components/`, and `.ring-control` joins the shared surfaces.
  `ContactLinks` converts with them, since its hover is drawn on that ring. A
  look that a caller used to pass as utilities is now a typed prop, such as
  `tone="on-ink"` on `ResumeButton` and `size="sm"` on `Icon`. Pressed controls
  now look like their hover, including on touch screens. The pages otherwise
  look the same.
- **Molecules use named classes.** The screenshot frame and its reveal are
  shared, since the screenshot and the recording both use them. Pressing a work
  card, a screenshot frame, or a caption or breadcrumb link now looks like its
  hover. A tapped screenshot frame no longer keeps its firmer border after the
  tap, on screens without hover. The pages otherwise look the same.
- **Every page shares with a picture.** Only `/` had a share image: a page's
  own `openGraph` block replaces its parent's, image included. Each case study
  and `/autotrader` now has a card with its headline and screenshot, and the
  other pages use the site's card. `sharp`, which Next.js already installed, is
  a declared dependency, since it converts the screenshots for the cards.
  `check:behaviour` fails if a page loses its card or a card its screenshot.
- **A long headline word no longer runs off a phone** when the reader's default
  font is large. `check:overflow` gained phones at 24px and 32px, which catch it.
- **Breadcrumb links on phones are 24px tall to tap**, up from 16px, and look
  the same. Their keyboard focus ring shows whole: it was cut to one bar.
  `check:behaviour` now fails on any focus ring that is cut off.
- **The desktop rail is a landmark**, so screen reader users can jump to the
  profile and contact links. Its look is the same.
- **Shorter search titles for Tadvantage and myGarage**, and a shorter search
  description for Tadvantage (owner, 2026-12-24). The pages' own words stay.
- **The 404 page only says noindex.** It also named the home page as its
  canonical and said "index, follow". `check:behaviour` covers all three.
- **The browser checks exit once they have a verdict.** Google's updater can
  outlive Chrome holding its output pipes, which left them hanging.
- **Organisms and routes use named classes, and the conversion is done.** Markup
  that routes held moves into `MoreLink`, `Note`, `PrincipleList`, `GapsSummary`,
  `WorkGrid` and `SiteShell`. `article.css` and `recipes.ts` are gone, and
  `tailwind-merge` with them. Pressing a rail row, a chapter link or a text link
  now looks like its hover. The pages otherwise look the same.
- **`check:structure` fails a class in markup** that has no rule in a stylesheet,
  unless it only places the element inside its parent. It follows a class held in
  a constant, a map or a function, and fails one it can't follow: an import, a
  prop other than `className`, a name changed later, or an argument of a function
  that is handed on rather than called.
- **Every skill shows under reduced motion.** The skills strip stood still there
  and was cut off at its width. It wraps now.
- **The scroll cue always shows beside the sidebar** (owner, 2026-12-25). It was
  missing in windows 1024 to 1279px wide and under 768px tall, such as an iPad on
  its side in a browser. Under 896px tall it is shorter and sits lower,
  and only under 480px is it gone. In the windows it was missing from, a case
  study's screenshot gives it the room and can be over a third shorter.
- **The landing's scroll cue keeps off its hero.** It sat on the proof points or
  the skills in short tablet windows and on small laptops. The hero leaves it
  room on a laptop from 720px tall, and with no sidebar it stays away where it
  would cover text. `check:behaviour` holds both, with and without motion.
- **Links beside the scroll cue answer a click.** The cue's empty box, as wide as
  the page, lay over them until the reader scrolled: `driftpilot.ca` on its case
  study, in a laptop's window.
- **Chapter headings no longer run off a narrow phone** when the reader's default
  font is large. `check:overflow` gained the narrowest phone at 32px.
- **The skip link has room around its text** when it takes focus.
- **`check:behaviour` names the pages whose card shows a screenshot**, so a renamed
  class can't skip that check. It covers the skills strip and the skip link too.

## v2.2.0 — 2026-12-13

A minor: new checks. Lint and `check:structure` now enforce the stage 1 code
standard (#69), and every old violation they found is fixed (#70), so nothing
is suppressed. The components moved into atomic levels first (#65, #66). The
pages look and behave the same.

- **Every boolean reads as a yes-or-no question.** Local booleans, parameters
  and component props start with `is`, `has`, `can` or `should`: `open` is
  now `isOpen`, and the `hero` prop is now `isHero`. Lint checks all three,
  and rejects a bare prefix such as `can`. Props that mirror an HTML
  attribute, such as `disabled`, keep the HTML name. The sixteen names
  recorded in `eslint-suppressions.json` are fixed, so the file is empty. The
  pages are the same.
- **Lint and `check:structure` enforce the code standard.** ESLint now fails
  an import from a higher component level, a content value imported into a
  component, a default export outside route and config files, `any`, an object
  `type`, a component file over 200 lines and a function over 40 lines in a
  `.ts` module. The new `check:structure` fails a misnamed file or folder and
  a hex or colour-function value inside a component, reading only the files
  git would commit; the build and CI run it. Two `globals.css` comments that
  contradicted the palette are corrected. The pages are the same.
- **ESLint 10.** Version 9 is no longer supported. The same 86 rules are
  active, and nothing in the code had to change. Three plugins that
  `eslint-config-next` brings don't list ESLint 10 yet, so npm warns about them
  on install; each of their rules that reports was tried on code that breaks it.
- **The phone breadcrumb groups pages as the menu does.** It could have put an
  indented page under a heading whose group had already closed. No page was
  affected. `check:behaviour` now compares the two on every page.
- **Components are grouped by atomic level.** The 40 files in `src/components/`
  move from six folders into `atoms/`, `molecules/` and `organisms/`, and
  component files are named after what they export. Only paths, imports and
  comments change; the pages are the same.
- **One component per file.** `StackGrid`, `BarCrumbs`, `Location`,
  `Availability` and `ContactLinks` each get their own file. The unused `Label`
  and `Prose`, and three unused `Section` options, are gone. Every exported
  component has its description directly above it. The pages' markup is the
  same.
- **Routine dependency updates.** React 19.3.1, Tailwind CSS 4.3.5,
  tailwind-merge 3.7.3, simple-icons 16.41.0, puppeteer-core 26.1.0 and
  `setup-node` v7. simple-icons redrew the Python and Docker marks, so the
  skills strip's copies are regenerated.
- **The README matches v2.** It gives the landing's real release date, the
  contact buttons' real size and what the claims guard scans, and it now covers
  the browser checks, CI, releases and contributing. `AGENTS.md` had the same
  wrong date. `/standard` no longer prints backticks around allowed-tools.
- **Repository maintenance.** Dependabot now opens routine updates weekly, at
  most five at a time, with `next` and `eslint-config-next` in one pull
  request. `engines` pins Node to 22.x, so Vercel runs the version CI tests.
  `checkout` moves to v7 and `setup-node` to v6, and `@types/node` to 22.
- **Development tools: no known advisories.** `npm audit` went from 33 (1
  critical, 14 high) to 0. `@lhci/cli` moves from 0.14 to 0.17, which brings
  Lighthouse 13, and the rest are lockfile updates. Nothing that ships with the
  site changes. CI now runs the Lighthouse version in the lockfile instead of
  installing its own.
  - **The mobile budgets are tighter,** because Lighthouse 13 scores the same
    site higher: LCP on `/` reads 1.06 s in CI where 12.1 read 3.4 s. The
    limits go from 4500 ms to 1300 on `/`, from 3500 to 1700 on the rest, and
    performance from 0.85 and 0.90 to 0.95.

## v2.1.0 — 2026-12-12

A minor: new content. The case studies (#51), the roadmap (#52) and the AI
page (#53) describe the projects as of December 2026.

- **The AI page's figures and tools are current.** `/standard` counts 59
  documents and 4,088 lines, and says they are in a private repository. It
  now covers how releases are tagged and published, links this site's, and
  says one rules file serves Codex and Claude Code. The landing's AI card no
  longer lists Gemini CLI, which nothing in the repositories backs.
  - In every page's facts box, a link's arrow stays with its last word instead
    of wrapping onto a line by itself.
- **The roadmap is current to December 2026.** Shipped now holds Riflessi's
  homepage intro, its accessibility fixes and its interactive car, in place of
  three September items past the 60-day rule. Drive reads "In development ·
  early access open", as driftpilot.ca does, and its link goes to the bare
  domain, which is now the canonical one.
  - `check:behaviour` measures a page's end from its exact height. It used the
    browser's whole-number height, so a page ending on half a pixel failed
    with the right spacing. The limit is unchanged.
- **The Riflessi and DriftPilot case studies are current to December 2026.**
  - Riflessi's page said viewport size decides who gets the 3D scene. That
    stopped being true in December: phones and tablets get the car, and the
    page now says what keeps a device on the static version.
  - A new passage, "Since launch, December 2026", covers the light the visitor
    steers, the camera's rests, the car on phones, the Next.js patch, and what
    hasn't been measured. The period runs to December.
  - The scroll recording's caption says it predates the December update.
  - DriftPilot's 37 routes are scoped to the first build, and its CI evidence
    links the 6 October run.

## v2.0.1 — 2026-12-12

A patch: the Next.js security upgrade (#47).

- **Security: Next.js 16.2.7 to 16.5.1,** with `eslint-config-next` to match.
  `npm audit --omit=dev` went from 1 critical and 3 high (`next`, `postcss`,
  `sharp`, `source-map-js`) to 0 vulnerabilities. The critical advisories
  include remote code execution in `next/og`, which draws the share image, and
  in the Image Optimization API. Nothing on the site changes: the share image
  is byte-identical, and the pages load about 10 kB less script. Advisories in
  the development tools remain, and are handled separately.

## v2.0.0 — 2026-12-06

A major: a redesign. The overview becomes a landing page that scrolls (#32),
with one accent colour (#31). The rail numbers its pages (#34), then becomes
an ink-pill index as the phone gets a menu and the CR mark comes onto the site
(#35). The agent rules move to `AGENTS.md` (#33). Milestones are newest first;
where a later one changes an earlier one's detail (the phone's strip of pills,
the location line), the later one is what shipped.

- **UX: the rail, the phone menu, and heroes that fit tablets.**
  - **The rail is an ink-pill index.** Nav labels are set in capitals, and
    the current page is an ink pill (the site's `.chip`) with its number
    reversed inside it. Other rows take the sunk fill on hover, and nothing
    moves. Nested pages are set in under their heading, and the focus ring
    sits outside the pill. The rail still fits a 1366×768 window.
  - **The CR mark is on the site,** as a wordmark with the name beside it on
    two lines ("Clinton Jay / Ramonida."), at the head of the rail and in the
    phone's bars, linking home. It is drawn from the rail's ink and paper
    tokens through a mask, so the dark theme's mark is not the light one
    inverted. Every name and hero title ends on a full stop, drawn, so the
    titles' text and search snippets are unchanged.
  - **The rail's profile:** a square portrait, so the whole face shows in
    every window: the rail's full width from 58rem (928px) tall, a 64px
    avatar below that. The role and "Metro Vancouver" with a pin sit beside
    or under it, and the icon-only theme toggle directly under it. The
    footer has "Open to work" as a status label with the availability dot,
    the roles under it, the résumé, and four 40px contact icon buttons
    (email, GitHub, LinkedIn, the DriftPilot DP mark), centred.
  - **The phone has a menu.** The sideways strip of ten pills is gone. The
    bar (71px, `--bar-height`, which it takes rather than measures) has the
    wordmark with the breadcrumb under it, and a labelled Menu button; the
    pages drop their own breadcrumb below 1024px. Menu opens a modal
    `<dialog>`: the profile, the rail's own list with 38px rows, then the
    availability, the résumé and the contacts, on one 375×800 screen. Focus
    stays in it, Esc closes it, the page under it stops scrolling, and
    choosing a page closes it.
  - **The overview's headline is "I build web products end to end."**, in
    capitals like every other hero (owner, 2026-12-05); the lede is the rest
    of the sentence, and the social card shows both. Below 1024px a profile
    opens the hero: portrait, role, "Open to work | Metro Vancouver", the
    contact icons and the résumé at exactly their width, centred on a phone
    and in a row on a tablet, with the skills strip as its rule. The hero
    tightens its spacing on desktop windows under 52rem tall.
  - **The résumé is the orange button everywhere:** the rail, the menu, the
    phone profile, the hero, the contact block and every page's close. Beside
    it in the hero, "View selected work" is outlined. The accent's places are
    now the résumé, the one key figure, link hover and the availability dot
    (owner, 2026-12-05), and AGENTS.md, PRODUCT.md and the README say so.
  - **Heroes on phones and tablets.** Every page's first line sits 40px under
    the bar; a phone's hero is as tall as its content. There is no scroll cue
    on a phone, nor in a window of a tablet's width shorter than any tablet
    (md to xl, under 48rem tall), where the cue landed on the facts box. On
    a tablet the cue stays, and a hero with a shot fits one screen: the shot
    takes the height left, cropped from its top and never taller than its
    picture, and goes under 8rem. A tablet on its side sets the text beside
    a square shot, over the facts box, a size smaller.
  - **Pans play on their own on a phone, with Pause.** A work card's page
    pans down and back while at least half of it is on screen, under the
    same Play/Pause button as the Riflessi recording. A case study's tall
    capture does the same through a 16:10 window that is there in the first
    paint, so nothing under it moves when the script arrives. Under reduced
    motion or Save-Data nothing pans and the capture shows whole.
  - **Location is "Metro Vancouver"** in the rail, the menu and the phone
    profile. The structured data and the screening facts keep the city.
  - **Shared parts.** The profile reaches the chrome as props
    (`getProfileSummary`), so no component imports the content layer, and
    the nav's types live with the others in `src/types/content.ts`. The
    icons (`ui/icons.tsx`), the hairline control (`ui/recipes.ts`), the
    résumé button (in three sizes), the Play/Pause button, the pan
    (`ShotPan`) and its pace (`panDuration`) are each defined once.
  - **Checks.** `check:behaviour` holds the cue absent at five phone sizes
    and three short windows, present then gone on scroll at ten tablet
    sizes, and covering nothing in any hero at all thirteen, where every
    hero shot must also fill its frame. It holds every page's first line at
    one height, the phone bar at `--bar-height` on every page and the 404,
    the tall capture's window before any script, the bar's breadcrumb, the
    sheet (its pill, Esc, navigation), the profile's links and résumé, the
    pans' Pause and Play, a square portrait at four window sizes, and the
    menu fitting a 375×800 screen. Each screen size reuses one page across
    the routes, and entrance animations are finished rather than waited
    for, so the suite runs in 36s locally where it took 154s.
- **v2: the overview is a landing page.** `/` leads with what Clinton builds
  and four proof points that each link to the page owning the fact, then the
  work as four cards named by capability, how the work is done, the track
  record, what is unfinished (the roadmap's stages and the open gaps), and a
  contact block. It replaces the one-screen deck; Project OS keeps the deck
  as a template with its source and measurements. Every new line was written
  and approved in a private brief first, and the secondary figures moved to
  the pages that own them.
  - The role title becomes "Senior Full-Stack Product Engineer", and the
    roles sought add product roles. (The headline that shipped with it was
    replaced on 2026-12-05; see above.)
  - Riflessi's card plays its scroll recording; the others pan their live
    page on hover, loading it only then.
  - The scroll cue holds on the first screen of every page, under the
    headline's first letter, and leaves after 64px of scrolling.
  - The rail fits without scrolling from 768px tall: short contact labels,
    "Vancouver, BC", and the portrait's first step moved to 800px.
  - `check:behaviour` checks the landing instead of the deck, is split into
    one module per surface, and now fails if the rail scrolls at 768px tall
    or more; `check:overflow` drops the deck's tiles and viewports.
- **v2: one accent colour.** Signal orange joins the monochrome palette for
  the primary action, the one key figure and link hover, and nowhere else.
  It clears 5.00:1 in the light theme and 8.53:1 in the dark one, as text and
  under text, and `check:contrast` holds it there. Focus rings, which used
  the accent token while it was ink, now use ink itself. PRODUCT.md
  principle 5 records the change.
- **One set of agent instructions.** The rules moved from `CLAUDE.md` to
  `AGENTS.md`, which Codex reads, and `CLAUDE.md` imports it. The Codex copy
  had been untracked, and it still described the deck.
- **The rail says where you are.** Each page in the rail carries its number,
  and the current page's number is the same ink chip as its hero's. A rule
  down each group ties its pages to their heading, with the current page
  marked on it. AutoTrader.ca, a page as well as a heading, is numbered and
  answers the pointer like a link, and the practice pages stand apart from
  DriftPilot Studio. The current link's first letter no longer grows, which
  had moved every row under it 2px on each click. The rail has 7.5px to
  spare at 768px tall, up from 5.5px. The theme toggle is drawn with a
  hairline instead of a grey fill.
  - On a phone the bar's strip opens with the current page centred. It used
    to open at its start, with the current page off-screen on most routes.
    Its ends fade where the edge cuts a pill.
  - `check:behaviour` now checks that the rail marks one page on every
    route, with its hero's number, and that its rows hold still from page to
    page. It also checks that a phone shows the current pill.

## v1.0.1 — 2026-10-31

A patch: the résumé and the release role from #28, and the overview's
spacing and short-window fixes from #29.

- **The downloadable résumé has a new layout.** Its words are unchanged. It
  now comes from a markdown source through the same build as every tailored
  résumé: Skills in a sidebar on page 1, and Selected Projects, Education and
  Tools in one on page 2. The build checks that the PDF's text matches the
  source and that the phone number stays out. The file is 81 kB, down from
  94 kB.
- **The release role is stated accurately.** The Tadvantage case study, its
  deck highlight and the résumé now say Clinton was release master on
  several releases between v3 and v12.7, not that he owned every one.
  `check:claims` now fails on the old wording.
- **Two spacing fixes on the overview.** The History tile's figures no longer
  sit flush on their rule: they get 4px, all the room the tile has from 1024
  to 1439px wide. The skills strip's logos are 16px, on the icon scale,
  instead of 17px.
- **The overview fits wide windows that are short.** What each tile shows
  used to depend on width alone, but a tile's room depends on height too. A
  1728×860 window cut Tadvantage's figures at the tile's edge and lost its
  note, and 1440×790 (a 13-inch laptop) clipped three tiles. Each extra now
  needs a minimum height as well, and below it the tile shows what a
  narrower window would. `check:overflow` now tests the deck at the shortest
  window each of those minimums allows, and 441 window sizes from 1024 to
  2560 wide were swept clean.

## v1.0.0 — 2026-10-06

The first numbered release: the portfolio as it stands at clintonramonida.ca,
after every pull request from #1 to #26.

- **Ten routes.**
  - The overview, a deck of tiles.
  - AutoTrader.ca and its three case studies: Tadvantage, myGarage and Luxury
    tax.
  - The studio's two sites: DriftPilot and Riflessi.
  - History; How I use AI (the Project OS standard); and the Roadmap.
- **One reading path.** Every page carries its number from the rail, and each
  page's close offers the next one in rail order.
- **The overview fits one screen.** At 1024×760 and up it never scrolls. Below
  760px of height its rows grow to their content, and on a phone the tiles
  stack and the page scrolls.
- **Light and dark themes,** each checked independently for WCAG AA contrast.
- **Every claim checks out** against a repository or a live URL. The build
  fails if a retired claim comes back.
- **CI on every pull request:**
  - retired claims and contrast;
  - lint and typecheck;
  - the production build;
  - the fit and behaviour checks across viewports;
  - Lighthouse budgets on desktop and mobile.

### 2026-10-06 — The last changes before the tag (#24–#26)

- **#24:** a phone's page ends at the Résumé button instead of 64px of blank
  page past it. The Project OS counts and the repository URLs each live in one
  place.
- **#25:** the phone page-end check measures whichever element scrolls, so it
  can't pass without measuring. The role counts come from the role list. The
  GitHub handle is written once.
- **#26:** the README links the live site and says which budget it holds.
