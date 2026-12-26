# Kuldeep Pal — Portfolio Design System

This is the single source of truth for how this site looks and why. Every visual value in the
codebase comes from a token defined here (wired in `src/index.css` + `tailwind.config.ts`).
If you change a token, change this file in the same commit.

When editing UI with an AI agent, paste this file (or point the agent at it) first, and run the
[Visual consistency checklist](#visual-consistency-checklist) before finishing.

---

## 1. Design principles

1. **Editorial, not dashboard.** A portfolio is an *Experience* surface: the work leads from the
   first viewport and the interface recedes. Warm paper, serif display type, generous whitespace.
2. **One accent.** Terracotta is the only brand color. If everything is highlighted, nothing is.
   60-30-10 ratio: paper background / ink & surfaces / terracotta accent.
3. **Space over lines.** Separate with whitespace and surface tone, not borders. Fewer borders,
   fewer shadows — depth comes from soft, offset shadows only.
4. **Type is the interface.** Hierarchy is created with size and weight steps big enough to be
   obvious at arm's length — never with color or decorative labels.
5. **Motion has one job.** Content arrives (fade + small rise); nothing bounces, spins, or glows.
   One authored moment per page, not an identical entrance on every section.
6. **Accessible by default.** 4.5:1 contrast for body text, 3:1 for control edges, visible focus on
   every interactive element, 12px minimum font size, 44px tap targets, `prefers-reduced-motion`
   respected everywhere.

## 2. Color tokens

| Token | Light value | Dark value | Role |
| --- | --- | --- | --- |
| `--background` | `36 37% 96%` warm cream | `30 8% 10%` warm charcoal | Page canvas (the 60) |
| `--background-end` | `38 30% 93%` | `28 9% 8%` | Bottom of the page wash |
| `--foreground` | `214 30% 16%` ink | `38 28% 90%` | Body text |
| `--card` | `0 0% 100%` | `30 8% 14%` | Cards, raised surfaces (the 30) |
| `--popover` | `40 28% 92%` | `30 8% 17%` | Dialogs, sheets and popovers |
| `--primary` | `18 72% 30%` terracotta | `18 58% 62%` clay | Accent (the 10): CTAs, active states. Both keep small text ≥4.5:1 on their surfaces |
| `--secondary` | `202 23% 24%` deep slate-teal | `202 24% 21%` | Secondary emphasis and closing band |
| `--muted` / `--muted-foreground` | `38 24% 89%` / `212 18% 34%` | `30 7% 19%` / `34 12% 71%` | Quiet surfaces / secondary text |
| `--accent` / `--accent-foreground` | `188 28% 86%` / `198 30% 22%` | `190 22% 20%` / `188 30% 84%` | Page-top wash, hover tints and their readable label |
| `--border` | `32 24% 82%` | `30 8% 23%` | Hairlines and card outlines — decorative, so no contrast minimum |
| `--input` | `28 12% 50%` | `30 8% 50%` | Form outlines and outline buttons: a field's border is its only edge, so it needs ≥3:1 on page and card (WCAG 1.4.11) |
| `--ring` | = primary | = primary | Focus rings |
| `--brand-linkedin` | `210 90% 40%` #0A66C2 | `212 100% 67.3%` #58A6FF | The LinkedIn mark and its hover fill — the one per-network brand colour; tint at `/10` |

Light is the default. Dark mode is an explicit reader choice from the header or mobile menu,
stored in `localStorage` under `theme` and mirrored across tabs. The `.dark` class is applied to
`<html>` before the first paint when a choice is stored; it does not follow the operating-system
preference. The browser `theme-color`, native controls and Sonner toasts follow the same choice.
The switch cross-fades for 200ms and the reduced-motion kill-switch still wins.

Dark uses the same editorial palette at night rather than a neutral black: warm charcoal page,
one-step-lighter cards, lifted clay primary, and hue-preserving category tints. Full-page overlays
use black alpha (`bg-black/*`), never `bg-foreground/*`, because foreground is light in dark mode.
Brand marks authored as black-on-transparent are inverted or brightness-lifted only in `.dark`;
solid logo tiles remain unchanged.

**Rules**
- Body and placeholder text ≥ 4.5:1; large display text ≥ 3:1. On tinted surfaces, tint secondary
  text from that surface's hue — never reach for gray.
- No color outside these tokens. Brand icons (e.g. LinkedIn) use `tone-*` tokens, the LinkedIn
  mark uses `--brand-linkedin`, or the icon's own glyph in `--foreground`/`--muted-foreground`;
  never raw hex.
- **No gradient text.** The headline is plain ink; emphasis comes from weight or size. (Until
  Dec 2026 "production systems" wore a terracotta-to-teal gradient: it broke over two lines and
  turned grey mid-phrase, and a coloured phrase in a headline is the commonest generated-page tell.)
- **Terracotta is rationed, not sprinkled** — one per group of content: one primary button per
  screen, one terracotta link per card (the others take `link-ink`), one handwritten line per
  section. Projects went from 25 accent text nodes to 9 this way. The home hero keeps its four
  (greeting, button, bullet dots, the labels on the portrait): the portrait is the one bold element.

### Semantic skill-category tones

Each category pairs a tinted surface with same-hue text (never gray):

| Token | Light bg / fg | Dark bg / fg | Used for |
| --- | --- | --- | --- |
| `tone.data` | `204 45% 93%` / `204 40% 30%` | `204 32% 19%` / `204 55% 79%` | Data engineering, pipelines |
| `tone.ai` | `262 40% 94%` / `262 35% 34%` | `262 26% 22%` / `262 55% 82%` | AI agents, LLM work |
| `tone.backend` | `160 35% 92%` / `162 38% 26%` | `160 26% 17%` / `160 38% 76%` | APIs, backend systems |
| `tone.frontend` | `42 60% 91%` / `32 55% 30%` | `40 34% 18%` / `40 58% 77%` | Web, UI tooling |
| `tone.cloud` | `190 40% 92%` / `192 40% 28%` | `190 30% 18%` / `190 42% 77%` | Infra, cloud, DevOps |
| `tone.craft` | `350 40% 93%` / `350 35% 32%` | `350 26% 21%` / `350 55% 82%` | Practices, testing, craft |
| `tone.platform` | `36 16% 90%` / `30 10% 30%` | `36 14% 21%` / `36 24% 79%` | Cross-cutting platform work — a warm neutral, so it never reads as one domain |

Usage: `bg-tone-data-bg text-tone-data-fg` (badge/label pattern).

## 3. Typography

| Family | Variable | Role |
| --- | --- | --- |
| **Newsreader** (serif, optical-size variable) | `font-display` | h1–h3 display headings. The site's voice. |
| **Caveat** (handwriting, 600) | `font-hand` | The person behind the work: a greeting, a note, a one-line recommendation |
| **Inter** (sans) | `font-sans` | Body text, UI labels, h4–h6, buttons |

**Scale** (min font size anywhere: 12px)

| Step | Size | Weight | Family | Notes |
| --- | --- | --- | --- | --- |
| Display | `clamp(2.5rem, 6.2vw, 4.25rem)` / 1.04 | 500 | Newsreader | Hero statement; tracking −0.02em |
| h1 (page title) | `text-4xl sm:text-5xl` (36/48px) | 500 | Newsreader | Every inner page, via `PageHeader`; tracking −0.025em |
| h2 (section) | `text-xl sm:text-2xl` (20/24px) | 600 | Newsreader | tracking −0.02em. The same step on every page |
| h3 (card title) | `text-lg` (18px) | 600 | Newsreader | Never smaller than 16px in the serif |
| Handwritten | `text-2xl`–`text-3xl` | 600 | Caveat | Small x-height: set it about 1.5× the body size it should read as |
| Body | `16px` / 1.5–1.625 | 400 | Inter | `leading-relaxed` on multi-line paragraphs; measure about 70 characters (`.text-measure`) |
| Secondary | `14px` | 400 | Inter | `text-muted-foreground`; also the floor for any full sentence |
| Small | `13px` | 400 | Inter | metadata, skill names |
| Micro | `12px` | 500 | Inter | absolute floor, labels and captions only — never a sentence; uppercase tracking +0.08em only for real labels |

**Rules**
- Headings are balanced (`text-wrap: balance`) and get **more space above than below**. A title
  set as a `p` (a role or certificate title) carries `text-balance` for the same reason, and a
  unit the balance must not split — a level (`Engineer 2`), a two-word subject — is joined
  with a no-break space.
- Paragraphs wrap pretty (`text-wrap: pretty` on all `p`, set once in `index.css`): the engine
  rebreaks a paragraph's last lines instead of leaving a word or two alone on the final one. It
  only widens a short last line — line counts and page heights do not move — and does nothing
  where the last line is one long word.
- **Three neutral text tones, no more:** full ink (`text-foreground`) for names, titles and the
  statement; reading ink (`text-foreground/85`) for the thing the visitor came to read
  (quotes, open-row project details and blog summaries); muted (`text-muted-foreground`) for
  metadata. A fourth grey is drift — reuse one of these. (On the dark footer the muted step is
  `text-secondary-foreground/75`; placeholders are muted at 70%; a disabled control's opacity
  is a state, not a tone.)
- No kicker/eyebrow labels above headings. The heading carries its own weight.
- **The handwritten voice speaks in sentences, never in labels.** It is for things a person
  would say — the hero greeting, the note on the portrait, "I'd start with this one." Never
  for navigation, tag pills, buttons, numbers, or body copy. At most one handwritten line
  per section, in `--primary` (or `--accent` on the dark closing band).
- **Serif stays at 16px or above.** Below that, use Inter: a 15px Newsreader title next to 12px
  notes reads thin, and table data belongs in the sans anyway.
- **Content that is the point of the page is set as reading text** — quotes and stories at
  15–16px in full ink. Muted 14px is for metadata (dates, context, descriptions), never for the
  thing the visitor came to read.
- **Dates:** roles, education and credentials read `Mon YYYY`, with an en dash for ranges
  (`Jun 2022 – Present`). Posts read `Mon D, YYYY` (`Apr 13, 2026`) because a post's date is its
  currency. Long-form dates (`March 20, 2026`) only where a quote is cited.
- **Typographic punctuation:** curly apostrophes and quotes (`’ “ ”`), em dashes with spaces,
  en dashes in ranges. Never a straight `'` or a hyphen between dates. An opening quote hangs
  outside the measure: a paragraph that opens with `“` carries a first-line indent of minus the
  mark's own width (`-indent-[0.44em]` in Inter), so the first word lines up with the lines
  below it. Not on a centred line — there the hang only pushes the line off centre.
- **Title case for display titles.** Repository slugs, uppercase course names and pipe-separated
  headline walls never reach a heading; the raw value may sit underneath as the real name.
- Only the roman face of Newsreader is loaded. Emphasis inside display type comes from
  weight or size, not italics.
- Numbers that measure things (stats, dates, counts) use `.tnum` (tabular numerals).
- **`ch` counts zeros, not letters.** Inter's zero is wider than an average character: 68ch held
  about 86 characters per line, past the 80-character ceiling for sans body copy. `.text-measure`
  is 58ch, about 70–75 characters — use it for every paragraph and never set a wider measure.

## 4. Spacing & layout

- Base unit **4px**; compose sections from multiples of 4 (8/12/16/24/32/48/64/96).
- Container: `max-w-6xl` centered, `px-4 sm:px-6`.
- Section rhythm: `py-16 sm:py-24` between major sections; page top padding `pt-24` under the
  fixed header (the one true value — not 16, not 20).
- Tight groups, generous separation: items inside a group sit closer than the gap between groups.
- Cards: internal padding `p-5 sm:p-6` (small) or `p-6 sm:p-8` (a large surface: the lead quote,
  the resume band, the closing band). The featured project cards are `p-6`: a large surface, but
  cut to a third of the row. Nothing else — within a group, no card outranks another as "featured".
- **Every inner page closes the same way:** 64px after the last card, the closing band
  (`rounded-2xl`), 48–64px, the footer rule, the brand row. A page never just stops.

## 5. Radius & elevation

- Radius scale derives from `--radius: 0.75rem`: `rounded-lg` (0.75) inputs/pills ·
  `rounded-xl` (1.0) standard cards · `rounded-2xl` (1.25) large surfaces ·
  `rounded-full` pills/avatars. **No arbitrary values like `rounded-[1.75rem]`.**
- One card recipe: `bg-card rounded-xl` + either `shadow-card` (at rest) or `shadow-soft`
  (nested/quiet). A card that is not a link never moves on hover — a lift promises a click that
  never comes. On cards that are links: `hover:shadow-lift` + `hover:-translate-y-0.5`,
  `transition-[transform,box-shadow]` 200ms.
- Shadows always carry offset + blur. A zero-offset colored halo is decoration, not depth, and
  no button carries a glow: the terracotta fill is enough.
- `shadow-portrait` is the one deeper drop: a framed photo should sit further off the page
  than a card.
- **One organic shape.** `.shape-blob` (`--shape-blob`) frames the hero portrait only. It is
  a photo shape with its own token — never apply it to cards, buttons, or avatars elsewhere.

## Photos

Real photography appears in one place: the hero portrait inside its organic frame. The site
keeps to the professional story — no travel, hobbies or lifestyle sections.

- **Pinned labels** sit on the photo, not beside it: a white `bg-card` chip (`rounded-md`,
  `shadow-card`, 13px semibold `text-primary`, rotated ≤3°) for a place, and a handwritten
  note (`font-hand` on `tone-frontend-bg/90`, rotated ≤6°) for a voice. The portrait carries
  at most three labels, and they hang over the frame's edge.
- Photos are real and his own. No stock imagery and no placeholder photos.

## 6. Motion

- **Entrance:** `opacity: 0 → 1`, `y: 12px → 0`, 0.4s, ease-out. Shared presets live in
  `src/lib/motion.ts` — never hand-roll per component.
- **Lists arrive whole.** A list or tall block uses `revealSection`, which fires as soon as its
  top edge is 80px inside the viewport, whatever its height. No card inside a list animates on
  its own: there is no stagger preset.
- **Scroll reveal:** `whileInView` with `once: true`. `fadeInUp` (15% visible) for single blocks
  below the fold; `revealSection` for lists.
- **Hover:** small translate/scale (≤1.02 cards, ≤1.08 icons), 200ms — on interactive elements only.
- **Press:** every button and anchor dips to `scale: 0.97` while pressed — one rule in
  `index.css` (`button:active:not(:disabled), a:active`), using the `scale` property, not
  `transform`, so no transition eases it and it answers the press instantly. Disabled buttons
  are exempt, and so is an anchor laid out as plain inline text, on which `scale` has no
  effect. The dip pivots on the pressed point (`PressOrigin` sets the transform origin on
  pointer-down): scaled about its centre, a control drops a press that begins within 1.5% of
  its edge.
- One authored moment per page (the hero's page-load sequence). Everything else stays quiet.
- All motion is wrapped in `<MotionConfig reducedMotion="user">` and the CSS reduced-motion
  kill-switch in `index.css`.

## 7. Component recipes

- **PageHeader:** h1 (Newsreader 500, 36/48px) + one-sentence lede (`text-measure
  text-muted-foreground`) + an optional single action. Every page has a lede. No eyebrow.
- **Closing band** (inner pages, rendered inside the footer landmark): `bg-secondary rounded-2xl
  shadow-card`, handwritten "say hello" in `text-accent dark:text-accent-foreground`, h2 "Let's talk." in `text-secondary-foreground`,
  one line at 75% opacity, then a primary Get in Touch (to `/#contact`) over an outline Book a Call.
  Terracotta stays on that one button — the band itself is the deep slate-teal.
- **Home leads to the work.** The statement panel's three fact chips link to the pages that back
  them (Experience, Projects), and a "Newest post:" line links the latest article and All posts.
  The menu is never the only route to an inner page.
- **Card:** the one recipe above. Content order: title, description, meta. No icon-tile
  decorations unless the icon carries information.
- **Project list:** three featured projects lead as cards; the rest follow in one table, newest
  first. **Featured cards:** three to a row from 1024px, stacked below, arriving whole. Each is
  `rounded-2xl p-6 shadow-card` on one semantic tone chosen by what the project is (`tone.ai` for
  StaffReview, `tone.frontend` for the Paisa app, `tone.backend` for AIGenius Ticketing). The tint
  is the surface and its own `tone-*-fg` is every text on it but the title, which stays ink —
  never gray. The card opens with the project's own mark as a 56px solid tile
  (`public/project-logos/`, never hotlinked); a project without a logo gets the tile with an icon
  that says what it is, never initials. It carries the highlights only — the website behind the
  link carries the rest. Its action is an outline button, not a terracotta link: terracotta text
  falls to 4.23:1 on a tint in dark (`scripts/theme.test.mjs` holds ink and the button edge to
  their minimums on every tone, so a project can be moved onto any of them). A card is not a
  link, so it never lifts. **Table:** all remaining rows live in one bordered rounded box with a column header bar (`Project · What it
  is · Year · Stack · Links`, the bar hidden below 1024px and the Stack column below 1280px).
  From 1024px each row is one 44px line on one shared grid; phones stack a row over three lines.
  The chevron is a 44px target that turns when its row opens; one row is open at a time, and the
  open panel repeats the full stack (the column truncates) plus the details read from the
  repository's own README. Nothing is clipped: a tagline or stack too long for its column is cut
  with an ellipsis and kept whole in its `title`.
- **TagPill:** `rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground`.
  One size everywhere, and never `#`-prefixed.
- **Skill badge:** rounded-full `bg-muted px-3 py-1.5 text-[13px]`, with the official logo in a
  chip-sized circle when one exists and the name beside it. No monograms — a mark that repeats
  its own label ("AWS AWS") is noise.
- **Article list:** the same table recipe as the projects — one box, one 44px line per row from
  1024px (phones and tablets stack over three lines: title, date · topics, Read), newest first,
  no post above the others, one row open at a time. Each row opens with a mark: the post's own
  cover as a 40px rounded thumbnail where it has one, else the source's brand mark on a muted
  chip (`public/source-logos/`, brand colour). Columns: Date · Post · Tags (the two topics a
  recruiter scans for) · Read. The last column is a fixed 4rem, never auto — an auto column
  sizes to its content, which differs between the header bar (a label) and a row (a link), and
  every column left of it drifts out from under its header. Tags are curated per post, never
  the raw sync tags (Medium writes kebab-case vendor names and typos); the curation lives in
  the page, keyed by the article's link so article syncs cannot overwrite it, and a post not
  yet curated falls back to its raw tags, title-cased. The source is still said — in the row's
  mark, the Read link's label, and the open row (source). The open row shows the cover
  at reading size beside the summary and the curated tags as pills. Terracotta is for the Read
  link. A cover fills its 16:9 frame only when it has the pixels for it: a banner or a logo is
  shown whole (cropping one cuts it mid-wordmark), and an image under 480px wide is shown at
  160px, rounded, instead of being stretched. Whatever does not fill its frame sits on a
  blurred copy of itself, so every cover reads as a cover and none as an empty band. Covers
  are served from `public/covers/`, never hotlinked, so this page never depends on a third
  party to draw its own rows; the page maps the sync's cover URLs onto those local files
  (applying the sync's own `/max/<n>/` → `/max/1024/` rewrite before the lookup, so the map
  matches whichever form the data file carries), and a post whose cover is not in the map
  falls back to its source's mark if the load ever fails.
- **Quote card:** name (h2), the job part of the headline (the full headline in `title`, and
  never cut to one line — the employer is the part that counts), date · relationship, then the
  quote as reading text inside real quotation marks (each paragraph opens one, the last one
  closes it). No quote icon. A long quote previews to its last sentence end within a length,
  never a mid-word cut. The first quote leads at full width: who said it in a left column,
  the quote held to a reading measure beside it, and it expands in place. The other quotes
  sit three to a row from 1280px (two from 768px); "Read full recommendation" opens the whole
  quote in a dialog at a reading measure, because in a third of the page the longest quote
  would run forty lines. A dialog is Radix's (`ui/dialog`): focus lands on its Close button
  and stays inside, Escape closes it and returns focus, and it never shifts the fixed header.
  Its heading stays put while only the quote scrolls inside 85vh, with the Close button beside
  the heading: a phone has no Escape key, so a close button that scrolls away strands the reader. Each person may carry a portrait (`photo`, 48px round);
  without one the card simply has none — no initials and no placeholder.
- **Stat:** value in `.tnum text-xl font-semibold`, label in `text-sm text-muted-foreground`.
  No gradient values, no hero-metric template — and no number the site cannot stand behind
  (a vanity count that undersells is worse than none).
- **Buttons:** primary = `bg-primary text-primary-foreground` (no glow); secondary = the
  `outline` variant (`border border-input bg-background hover:bg-accent`). Both
  `rounded-lg px-5 py-2.5 text-sm font-medium`, and never under 44px tall. On the closing band the
  secondary is `border-secondary-foreground/40 bg-transparent`.
- **Links beside an accent link:** `link-ink` — ink text with a hairline underline that fills on
  hover. One terracotta link per card (Projects rows: the live app, else the source code). On a
  tinted surface the accent is an outline button instead, where the tint would undercut it.
- **Tap targets are at least 44px.** Buttons and icon buttons are `h-11`; inline links use
  `-my-1 py-3`, so the hit area grows without moving the row; icon-only links get an invisible
  rim (`after:absolute after:-inset-1`).
- **Links that leave the site:** if the whole card is the link, append `sr-only`
  "(opens in new tab)". An icon-only link says so in its `aria-label`. An image that only
  decorates a title right below it gets `alt=""`. An `aria-label` replaces everything inside
  the link for assistive technology, so a labelled link must carry "(opens in new tab)" in the
  label itself — hidden text inside it is never announced.
- **Page head:** `index.html` carries the description, the social tags and the ProfilePage
  structured data, because a crawler that never runs scripts reads only that file.
  `PageMeta` changes those tags in place and never adds a second copy of one: two
  description tags leave the first one in front and a search engine free to pick either.
  Every page passes its own description. Canonical, `og:url`, `og:image` and `sitemap.xml`
  all name the `www` host: the bare apex redirects to it, and a canonical that points at a
  redirect is a canonical search engines may not follow.
- **Theme before first paint:** the stored theme is applied by `public/theme-init.js`, a
  same-origin classic script loaded synchronously early in `<head>`. It is a file rather than
  inline markup because the production Content-Security-Policy in `vercel.json` permits
  scripts from `'self'` only; an inline copy is silently blocked and returning dark-mode
  readers get a light flash. `src/lib/theme.ts` takes over once the app boots.

## 8. Accessibility checklist

- [ ] Contrast: body ≥ 4.5:1, large text ≥ 3:1 (check muted text on tinted surfaces)
- [ ] Form outlines ≥ 3:1 against the page and the card (`--input`; automated scans do not check this)
- [ ] Text inputs are 16px on phones (iOS zooms the page under a smaller focused field)
- [ ] Name and email fields carry `autocomplete` tokens
- [ ] Every interactive element has a visible `:focus-visible` ring (global default in index.css)
- [ ] The skip link moves focus into `<main>` (`tabIndex={-1}`)
- [ ] Icon-only controls have `aria-label`
- [ ] Theme toggle is labelled "Dark mode" with `aria-pressed`, a 44px target, and is present in desktop and mobile navigation
- [ ] Mobile menu: `aria-expanded` + `aria-controls`; Radix Sheet for focus trapping
- [ ] Modals/tooltips use Radix primitives with dialog semantics and Escape-to-close
- [ ] Tap targets ≥ 44×44px (WCAG 2.2 §2.5.8 asks 24px; phones deserve 44)
- [ ] `prefers-reduced-motion` yields a still, fully usable page
- [ ] Heading order is logical (one h1 per page, no skipped levels)
- [ ] Every page renders inside `Layout` — header, skip link and footer included
- [ ] Every page ends with a way forward (closing band or a back link)
- [ ] Content sits inside a landmark; the closing band is part of the footer
- [ ] A failed form submission explains itself beside the form and stays until the next attempt
- [ ] Card-wide external links announce "(opens in new tab)"; decorative images have `alt=""`
- [ ] A link that opens a new tab says so in its accessible name (inside the `aria-label`, when it has one)
- [ ] One description tag per page, and it describes that page

## 9. Browser surfaces (do not ship defaults)

Text selection (`::selection`), focus rings, placeholder color, scrollbar, caret, underline
offset, and tabular numerals are themed in `index.css`. If you add a surface, theme it.

## 10. Visual consistency checklist

Run before finishing any UI change:

1. Every color/size/shadow used comes from a token — zero raw hex, zero arbitrary Tailwind values.
2. One card recipe, one radius story, one pill size per page.
3. Spacing snaps to the 4px grid; groups are tighter than the gaps between them.
4. Type hierarchy is obvious when you squint: display, headings, body, meta are distinct steps.
5. No eyebrow labels, no gradient text, no glow on buttons, no decorative glass/blur.
6. The handwritten face appears only in sentences — at most one per section, never as a label.
7. Hover/disabled/loading/error states exist for every interactive element.
8. Both 1440px and 390px look intentional; nothing overflows, nothing is cramped.
9. Squint test passes: the page reads as blocks with clear priority, not as even tiles.
10. No list staggers in, and nothing lifts on hover unless it is a link.
11. Body paragraphs hold about 70 characters per line; no sentence is set below 14px.
12. Home links to its inner pages from the body, not only from the menu.
