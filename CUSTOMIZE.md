# Making Verge & Valley yours

Most of the website is the owner's to change in the dashboard, without code.
A few things are code on purpose: the layout, the services' questions, the
colours the design can carry, the bundled photographs.

## In the dashboard (`/admin/`)

**Settings** — the business's name (the wordmark, page titles and footer),
phone (it also appears in the header and in the form's urgent notice), email,
address, messaging link, the website's address, **Region and currency**
(prices show only once a currency is chosen), **Service areas** (name +
postcode beginnings), taking online requests on or off, the **urgent notice**
(shown when a visitor says water is coming in now — never promise a response
time there), **Email** (the sender of request emails). The default words of
the website name no business and no town: read every section of **Website**
anyway and make it yours.

**Services** — names, summaries, descriptions, starting price and price note,
a photo per service, which services are offered, and the request form's
questions. In a description, lines that start with `- ` become the
**Included** checklist on the service page; blank lines separate paragraphs.
The flat-roofs service shows its section drawing until you upload a photo.

**Projects** — the portfolio: title, place (a neighbourhood, never a street
address), month, services, summary, story and photos. Give two of your own
photos of the same roof the roles **Before** and **After** with the same pair
number and the project page shows a before-and-after comparison. Only
published projects are public.

**Website** — the words and pictures of `src/site/content.ts`:

| Section | What it controls |
|---|---|
| Brand | logo (optional; otherwise the name is the wordmark), accent colour (Copper, Lead blue, Lichen green, Tile red, Graphite — every one keeps text readable), the short descriptor under the name |
| Home page — top | the line above the headline, the headline (words between `*asterisks*` are set in the accent), the introduction, the main photo and its caption, the button and the second link |
| Roof types (the section drawing) | show it or not, title, introduction, up to four roof types: name, short description, **layers top to bottom, one per line (up to six)**, pitched or flat, and the covering's colour. The drawing follows your words: a layer named “battens”, “membrane”/“underlay”/“felt”, “boards”/“sarking”/“deck”, “insulation”, “rafters”/“joists” or “gap” gets that layer's symbol; anything else is hatched |
| Home page — sections | the services and projects titles and introductions, the steps of “From request to quotation”, the closing call to action |
| About page | title, introduction, text, photo, up to four principles (“General notes”) |
| Service areas page | title, introduction, photo (the list itself is in Settings) |
| Contact page | introduction, when you answer (optional) |
| Questions and answers | up to eight, shown on Contact and on the request page |
| Privacy page | the text. **Check it against how you really handle requests before publishing** |
| Footer | short line, legal line (company number…), “Owner sign-in” link on or off |
| Search engines | the home page's description |

Save draft → Preview → Publish (and confirm). Published words show at once;
the pages search engines read change at the next build (README,
“Publishing”).

## Selling outside the UK

The demo business is in Edinburgh, so the samples are British: English as
written in the UK, pounds, the London time zone, metres and postcodes. A
business elsewhere changes these in the dashboard, without code:

- **Settings → Region and currency.** *Language and region* (a code such as
  `en-US`, `en-IE`, `fr-FR`) sets how dates and amounts are written and
  the language every page declares (`<html lang>`, written into the pages at
  the next build). *Currency* — choose it before entering prices: it cannot
  change once amounts are recorded. *Time zone* — request times and the dates
  visitors may choose follow it (a new installation starts on UTC).
  *Measurements* — metric or imperial.
- **Number questions are in the business's unit.** An area question such as
  “Roughly how large is the roof?” asks in the unit *Measurements* names (m² or sq ft); answers are
  stored as typed, never converted — so choose it before requests arrive.
- **Phone numbers.** Write the public phone (Settings → Contact methods) the
  way your customers dial it. The call link keeps only the digits and a
  leading `+`, so the international form (`+33 1 23 45 67 89`) works from
  anywhere. Visitors may type any number of 6–15 digits, with spaces,
  brackets, dots, dashes and a leading `+`.
- **Words that are code.** The form's own labels (“Postcode”, “Your name”…)
  and the page furniture are English in
  `src/quote/QuoteForm.tsx` and `src/components`; change them there for
  another language or for “ZIP code”. Everything the owner writes is in the
  dashboard.

## In the code

| To change | Edit | Then |
|---|---|---|
| The services and their questions for a **new** installation | `src/site/niche.ts` | `setup` installs them in a new project. On a running website, change them in the dashboard instead — never reuse an option id for a different meaning |
| The defaults of the dashboard's fields, or add a field | `src/site/content.ts` (+ the component that shows it) | Keep field ids: they are the stored keys |
| The accent colours the owner may choose | `src/site/palette.ts` → `ACCENTS` | Each must keep 4.5:1 with white text and as text on paper (`#f3f2ee`) and panel (`#e7e6e0`), with an `onDark` partner ≥ 4.5:1 on slate (`#1b2226`) — check before adding one |
| The roof-material colours of the drawing | `src/site/palette.ts` → `MATERIALS` | Shapes and swatches only, never text |
| How a layer name becomes a drawing | `src/components/RoofSection.tsx` → `layerKind` | Keep `tests/pages.spec.ts` green |
| Colours, type, spacing | `src/styles/index.css` (tokens at the top) | DESIGN.md says what each is for; re-measure the fallback fonts after a type change (`scripts/measure-fonts.mjs`) |
| The demo | `src/site/demo.ts` | Fictional data only: `.example` addresses, drama-range phone numbers |
| The address and indexing | `.env` → `SITE_URL`, `SITE_INDEXING=off` | — |

### Replacing the bundled photographs

The bundled photographs are real stock photographs under the Pexels licence
(PHOTOS.md; credits in ASSETS.md) — illustration, never your business's work.
They fill the home page, five service pages and the About and Areas pages
until the owner uploads photos in the dashboard — the dashboard's photos
always win. Projects never use bundled photos on a live website.

To change the bundled set itself: put your masters (at least 2000 px wide) in
a folder **outside** the repository, edit `photos.json` (one entry per photo:
id, master file, source, widths, crop, retouch, alternative text), then in
this folder:

```bash
npm install --no-save sharp@0.34.5          # once: the image tool (not part of the website)
node scripts/process-photos.mjs --masters <folder>
```

It writes AVIF and WebP at three or four widths to `public/photos/` and the
registry `src/site/photos.generated.ts`. Update PHOTOS.md and ASSETS.md with
where each photo came from and its licence. Never hotlink; never use a photo
whose licence you cannot state.

### What to leave alone

- The request form's rules (validation, request keys, retries, urgency, a
  changed form, a paused business) belong to the engine's form controller.
  Change the layout in `src/quote/QuoteForm.tsx`, never the rules.
- `src/site/templates.tsx` renders the same components the browser does; the
  data it embeds is public data only. Never pass it anything private.
- The dashboard is the engine's (`/admin/`). Do not build another one.
