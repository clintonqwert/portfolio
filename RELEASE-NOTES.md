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

- **The rail is redesigned.** The drop cap is gone: every nav label is
  set in capitals, the voice of the hero titles, and the current page is an
  ink pill (the site's `.chip`) with its number reversed inside it. Other
  rows take the sunk fill on hover, and nothing moves. Nested pages are set
  in under their heading without the rule, and the focus ring sits outside
  the pill. The portrait fills the rail's width instead of leaving a gap on
  its right, and the rail still fits a 1366×768 window.
- **The overview's headline is in capitals,** like every other page's hero
  (owner, 2026-12-05). PRODUCT.md records the change.
- **The résumé button is in the accent,** in the rail, the phone menu and
  the phone profile, so it reads as an action and not as a nav row.
- **The phone has a menu.** The strip of ten pills that scrolled sideways
  under the bar is gone. The bar, in the page's gutter, has the name with
  the breadcrumb under it, and a labelled Menu button; the pages drop their
  own breadcrumb below 1024px. Menu opens the rail's own list as a
  full-screen sheet with 44px rows, the portrait and role with an icon-only
  theme toggle beside them, then the résumé and contacts. The sheet is a
  modal `<dialog>`: focus stays in it, Esc closes it, the page under it
  stops scrolling, and choosing a page closes it.
- **The overview's phone profile opens the hero.** Centred on a phone, in
  a row on a tablet: portrait, place, availability, the links as icon
  buttons (email, GitHub, LinkedIn) with driftpilot.ca as a labelled
  button, then the résumé. It repeats neither the name (in the bar) nor the
  role (the headline under it), and the skills strip is its rule instead of
  a line. The hero's own résumé button shows only on a desktop.
- **The availability dot is the accent, and glows.** A halo, and a slow
  ring under normal motion only.
- **Every phone hero starts 40px under the bar** and is as tall as its
  content, so pages read the same from the top and no short hero leaves an
  empty screen. `--bar-height` is 57px, the menu bar's real height (it was
  still the old two-row bar's 89px).
- **No scroll cue on phones; on a tablet the hero fits above it.** A hero
  with a shot is one screen tall from md to xl, the shot taking the height
  that is left (cropped from its top, gone under 8rem). The overview's
  headline is two lines in capitals (22ch), and it tightens its spacing on
  desktop windows under 52rem tall.
- **The overview's headline is "I build web products end to end."** (owner,
  2026-12-05). The role title is back under the portrait in the phone
  profile, so the headline says what the work is instead of repeating it;
  the lede is the rest of the sentence. The social card shows both.
- **Location is "Metro Vancouver" with a pin** in the rail, the menu and the
  phone profile. The structured data and screening facts keep the city.
- **The menu's contacts are icon buttons,** like the phone profile's, and
  the availability line wraps only when it has to.
- **A phone's work-card pans play on their own, with Pause.** They were
  driven by the reader's scroll; now each pans down and back while its card
  is on screen, under the same Play/Pause button as the Riflessi recording,
  which is one shared component now.
- **A tablet on its side sets the hero's text beside its shot,** square
  and cropped from the page's top, over the facts box; the text steps down
  a size to fit its half.
- **The portrait is always a square,** so the whole face shows everywhere:
  full width on a tall screen, a 64px avatar beside the name on a short
  one (an iPad mini on its side cut it off).
- **One set of contact links:** four 40px icon buttons (email, GitHub,
  LinkedIn, the DriftPilot DP mark) in the rail, the menu and the phone
  profile. The phone profile's résumé is exactly their width.
- **"Open to work" is a status label** with the glowing dot, which never
  wraps, and the roles are the line under it.
- **Every résumé link is the orange button,** in the hero, the contact block
  and every page's close too; in the hero, "View selected work" is the
  outlined one beside it.
- **The CR mark is on the site,** as a wordmark with the name beside it on
  two lines ("Clinton Jay / Ramonida."): at the head of the rail, and in the
  phone bar and the menu's bar with the breadcrumb under it. It links
  home and inverts in the dark theme. The rail's profile card leads with the
  role now the name is above it, and its large portrait starts at 58rem
  (928px), where the rail has the room. The bar is 71px (`--bar-height`),
  and the menu's rows are 38px so it still fits a 375x800 screen.
- **Every name and hero title ends on a full stop,** as the rail's name and
  the overview's headline did: the phone bar, the menu, every page's title
  and the social card. Drawn, so the titles' text and search snippets are
  unchanged.
- **Tablets start every hero where phones do,** 40px under the bar; the
  argument centres in the screen only from lg.
- **The contact icons are centred under the résumé** in the rail and the
  menu, and the phone profile reads "Open to work | Metro Vancouver" on one
  line, the roles under it.
- **The rail's theme toggle sits directly under the portrait,** beside the
  name on a tall screen and under the avatar on a short one: one grid,
  two arrangements.
- **The phone menu fits one screen,** down to 375x800.
- **A case study's tall capture pans on a phone** through a 16:10 window,
  with the same Pause as the work cards.
- **Shared chrome.** Stroke icons (`ui/icons.tsx`) and the hairline control
  recipe (`ui/recipes.ts`) replace copies in five files; the theme toggle is
  icon-only, and the unused contact layouts are gone.
- **Checks.** `check:behaviour` holds the cue absent at five phone sizes,
  present then gone on scroll at ten tablet sizes, covering nothing in any
  hero at seven, and every page's first line at one height on a phone. It
  also covers the bar's breadcrumb, the sheet's pill, Esc and navigation
  from the sheet, the profile's links and résumé (and that the two match in
  width), the phone pan's Pause and Play, a square portrait at four window
  sizes, and the menu fitting a 375x800 screen.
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
