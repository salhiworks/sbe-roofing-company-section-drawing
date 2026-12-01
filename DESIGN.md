# Verge & Valley — design

Starter `roofing-company-section-drawing` · niche `roofing-company` (engine
niche `roofing`) · demonstration brand **Verge & Valley** (fictional roofers,
Edinburgh and the Lothians). The concept study, with the rejected alternative,
is in the collection's `concepts/roofing-company-section-drawing/`.

## The business

**What a roofer sells.** Most work starts with a problem the owner cannot see:
a damp patch on a top-floor ceiling, a slate on the lawn after a gale, a
survey for a sale that "mentions the roof", gutters overflowing. The trade
answers with six kinds of work, each with an honest scope:

| Service | What it is | How it is priced |
|---|---|---|
| Roof inspections | covering, ridge and hips, leadwork and valleys, chimneys, gutters, roof space where reachable; optionally a written report with photographs (sales, factors, insurers) | a fee confirmed before the visit (the demo shows "From £150" — fictional) |
| Roof repairs | slipped/cracked slates or tiles, ridge and hip bedding, leak tracing, temporary weatherproofing | quoted after an inspection |
| Roof replacement | stripping and re-covering a pitched roof in natural slate or tiles, sarking/deck, membrane, battens, ridges, valleys, insulation while open | quoted after a survey |
| Flat roofs | felt, rubber (EPDM), fibreglass (GRP), decking, insulation, trims and outlets | quoted after an inspection |
| Leadwork & chimneys | flashings, valleys, dormer cheeks, bay roofs, repointing, flaunching, pots, taking a stack down | quoted after an inspection |
| Gutters & roofline | clearing, re-aligning, re-jointing, new gutters and downpipes, fascias, soffits, bargeboards | quoted after a visit |

**What a roofer needs to reply** — and no more. The service; the kind of
building (detached, terraced, a tenement with a shared roof, a business);
what the roof is covered with (with "Not sure" as a first-class answer:
most people do not know); what has been noticed; whether water is coming in
now; roughly how much of the roof is involved; storeys (access and
scaffolding); area and postcode; how to reply. Per service only what that
service needs (`src/site/niche.ts`): an inspection asks *why*; a replacement
asks *why*, the covering wanted and the age of the roof; a flat roof asks
*what it is over*; leadwork asks *which parts*.

**What it must not ask.** No access codes, alarm details, key safes, or when
the home is empty; no dates to "book", no payment or bank details, no
attachments. The form says, at each point that matters, that a request is
neither a booking nor a price.

**Urgency, honestly.** A "yes" to *Is water coming in at the moment?* shows
the engine's urgent notice — "If water is coming in now, please phone us as
well as sending this request." — with a call button. It promises no response
time and no dispatch.

**What a quotation is and is not.** It follows an inspection (or good
photographs); it sets out what was found, each layer of the work, the
materials and the price; nothing is agreed until the customer accepts it.

**No invented claims.** No certifications, trade-body memberships, warranties,
guarantees, lifespans, years in business, reviews, ratings or response times —
in the defaults, the demo or the structured data. The defaults of
`src/site/content.ts` are true of any careful roofer; the demo's own words
(Verge & Valley, Edinburgh) are in `src/site/demo.ts` only.

## The concept: a section drawing

Roofers work from drawings: the **section** through a roof's build-up, the
elevation with verge, eaves, ridge and valley marked, and the **title block**
in the corner of every sheet. The website is that drawing set.

- **Title-block header.** Ruled cells — brand, the "sheets" (pages), the
  phone, and the request cell in the accent — with a double rule beneath. On
  phones: the brand and a Menu cell that opens a numbered sheet index.
- **The first sheet (hero).** An expanded headline across the measure, with
  the asterisked words in the accent; a *Register of services* (01–06) beside
  it on wide screens; the photograph framed as a sheet with registration
  corners and a title strip: *Sheet 01 · caption · Demonstration photograph*.
- **Service sheets.** The six services as a ruled grid of sheets (number,
  photograph or drawing, name, summary, how it is quoted).
- **The roof section (signature).** One tab per roof type — natural slate,
  clay & concrete tiles, flat, standing-seam metal — each an SVG cross-section
  of its build-up on a drafting grid, the layers numbered and listed in a
  legend. The drawing is **made from the owner's words**: `roofTypes.items`
  lists each type's layers top-down; a layer called *battens*, *membrane*,
  *boards*/*sarking*/*deck*, *insulation*, *rafters*/*joists* or *gap* is drawn
  with that layer's conventional symbol, anything else as a hatched band; the
  covering's colour comes from an approved material swatch, and a toggle draws
  it pitched or laid to a fall. Without JavaScript every section is shown one
  after another. The flat-roofs service has no fitting stock photograph, so its
  sheet and page show its section drawing instead of borrowing an unrelated
  photo.
- **Roofs on record.** Projects as alternating record rows on the home page,
  a card grid with service filters on `/projects/`; every demo project is
  labelled a demonstration. Grids never leave a half-empty last row (a lone
  last card becomes a wide card with its title block bottom right), and a
  project's numbered "Details" follow their count: one spans the sheet, two
  sit side by side, an odd number leads with one wide detail.
- **Procedure.** "From request to quotation" as a dimension chain of numbered
  stations.
- **General notes** (About) and **Notes** (questions) in the numbered style of
  a drawing's notes.
- **The request sheet.** Four steps (*The roof · Where · Your details · Check
  and send*) with a segmented progress rule; beside them a title block that
  fills in live as the visitor answers ("4 of 9 filled in"); on phones it sits
  under the form. A demo-only "Fill in fictional sample details" uses the Demo
  Engine's `prefill()`. The receipt is its own sheet: reference, received,
  service, and what happens next — in the demo it says plainly that nothing was
  sent.

## Type

One OFL family, **Archivo** (variable: weight 100–900, width 62–125;
`@fontsource-variable/archivo` 5.3.0, latin subset preloaded), used at three
widths like a lettering standard: **expanded** (125 %, weight 640) for display,
**normal** for reading, **condensed capitals** (72 %, 650, tracked) for labels.
No serif, no monospace.

**Metric-matched fallbacks** (Phase 07B lesson). Each width/weight range has
its own `@font-face` "Archivo Fallback" on a local font, scaled by
`size-adjust` to Archivo's measured width (`scripts/measure-fonts.mjs`,
Chromium, macOS fonts):

| Range | Local font | size-adjust |
|---|---|---|
| 50–89.9 % (labels) | Arial Narrow Bold | 91.5 % |
| 90–107.9 %, < 550 | Arial | 98.3 % |
| 90–107.9 %, ≥ 550 | Arial Bold | 96 % |
| 108–115.9 % (sub-headings 112 %) | Arial Bold | 109.8 % |
| 116–121.9 % (118 %) | Arial Black | 99.2 % |
| 122 % + (display) | Arial Black | 106 % (headline sentences) |

Measures use `em`, not `ch` (the "0" differs between the two fonts).
`tests/fonts.spec.ts` blocks the web font and checks that the hero's headline,
introduction and buttons keep their lines at 1440 and 390 px (Chromium; it
skips itself where Arial and Arial Black are not installed, e.g. a Linux CI
runner — there the fallback falls through to the system sans and is not
metric-matched).

## Colour

| Token | Value | Use | Contrast |
|---|---|---|---|
| paper | `#f3f2ee` | page | — |
| sheet | `#fbfbf9` | drawing sheets, cards | — |
| panel | `#e7e6e0` | tabs, notes | — |
| ink | `#15191c` | text, rules | 15.8:1 on paper |
| ink-soft | `#4a5257` | secondary text, labels | 7.1:1 on paper, 6.4:1 on panel |
| slate | `#1b2226` | dark bands, footer | paper text 14.4:1; `on-dark-soft` `#a9b1b5` 7.4:1 |
| error | `#a3261b` | form errors | 7.4:1 on white, 7.1:1 on sheet |

**Approved accents** (`src/site/palette.ts`, the only ones the dashboard
offers): Copper `#a2461c` (default; 5.47:1 on paper, 4.90 on panel, white text
6.12), Lead blue `#2e5269`, Lichen green `#3f5c3d`, Tile red `#9a3324`,
Graphite `#3a4247` — each ≥ 4.5:1 as text on paper and panel and with white
text on it; each has a lighter partner for the dark bands (≥ 5:1 on slate).
**Materials** (covering colours in the drawing: blue-grey slate, clay red,
concrete grey, lead grey, zinc, black membrane, copper) are drawn as shapes
and swatches, never as text.

## Motion

Only small things move: arrow nudges, a photo's 2.5 % zoom on hover, and the
section drawing building up layer by layer (70 ms apart) when a tab is
chosen. `prefers-reduced-motion: reduce` switches every transition and
animation off (`tests/a11y.spec.ts` checks both).

## Photography

Real Pexels photographs (PHOTOS.md): cool slate greys and overcast skies, with
clay red as the one warm material — the palette of the site. No recognisable
faces (one roofer seen from behind; two small brand marks blurred), no
signage, no house numbers. Each demo project shows one place; there is no
before/after (no genuine matching pair exists).
