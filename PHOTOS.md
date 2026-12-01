# Photographs — Verge & Valley

**The photographs bundled with this starter are real stock photographs from
[Pexels](https://www.pexels.com), used under the
[Pexels License](https://www.pexels.com/license/). They are not MIT-licensed**:
the starter's code is (LICENSE); the photographs stay under the Pexels licence
of their photographers. No photograph here is AI-generated, and none was
edited generatively.

## What you may do with them

- Use them as part of a website made from this starter, as they are or
  cropped, resized and compressed (they already are).
- Not: sell or give them away on their own (as photos, a photo pack or a
  download), put them on another stock or wallpaper site, or suggest that the
  people or places shown endorse a business.
- **For a real business, replace them with your own photographs** in the
  dashboard (Website, Services, Projects). A stock photograph is never
  presented as work your business did — that is why the demo labels every
  project "Demonstration project — stock photographs, not this business's own
  work", and the home, About and Areas photographs "Demonstration photograph".

Credit is not required by the Pexels licence, so the website shows none; it is
given here.

## The photographs

| Used as | Photographer | Source | Original, crop and any retouching |
|---|---|---|---|
| `hero-slate` (2.4:1), `hero-slate-43` (4:3, phones), `slate-dormers` (whole frame) | [Michaela St](https://www.pexels.com/@michaela-st-3448542/) | [Pexels 37771658](https://www.pexels.com/photo/slate-rooftop-with-green-shuttered-dormers-37771658/) | 5472×3648; the hero crops keep one dormer in a field of slate |
| `slate-fishscale` | [Michaela St](https://www.pexels.com/@michaela-st-3448542/) | [Pexels 20764049](https://www.pexels.com/photo/birdhouse-on-house-rooftop-20764049/) | 5869×3882, whole frame |
| `slate-mansard` | [Maria Orlova](https://www.pexels.com/@orlovamaria/) | [Pexels 4913431](https://www.pexels.com/photo/facade-of-building-with-brick-wall-4913431/) | 3000×4500; 4:3 crop of the roof (top) |
| `mossy-roof` | [Maria Orlova](https://www.pexels.com/@orlovamaria/) | [Pexels 4916165](https://www.pexels.com/photo/aged-residential-house-exteriors-under-light-sky-4916165/) | 3000×4500; 4:3 crop of the roof and chimney |
| `roofer-tiling` | [Clément Proust](https://www.pexels.com/@clement-proust-363898785/) | [Pexels 31771166](https://www.pexels.com/photo/roofer-working-on-new-house-roof-installation-31771166/) | 4672×7008; 4:3 crop. A roofer seen from behind (face not visible). Light blur over a printed brand name on a cardboard box and over the brand mark of a cordless drill |
| `tiles-on-battens` | [Clément Proust](https://www.pexels.com/@clement-proust-363898785/) | [Pexels 31763541](https://www.pexels.com/photo/roof-installation-with-terracotta-tiles-in-progress-31763541/) | 4672×7008; 3:2 crop that leaves out two tools and the printed underlay at the edge |
| `stripped-roof` | [Clément Proust](https://www.pexels.com/@clement-proust-363898785/) | [Pexels 31763534](https://www.pexels.com/photo/rustic-roof-renovation-with-chimney-and-ladder-31763534/) | 4672×7008; 3:4 crop |
| `chimney-stacks` | [Cara Denison](https://www.pexels.com/@cara-denison-886614634/) | [Pexels 36137712](https://www.pexels.com/photo/chimney-with-birds-perched-on-roof-36137712/) | 4239×2825; 4:3 crop |
| `eaves-rain` | [Adrien Olichon](https://www.pexels.com/@adrien-olichon-1257089/) | [Pexels 2663254](https://www.pexels.com/photo/photo-of-roof-while-raining-2663254/) | 6000×4000; 4:3 crop |
| `rooftops` | [Zekai Zhu](https://www.pexels.com/@zekai-zhu-214984943/) | [Pexels 11827651](https://www.pexels.com/photo/houses-with-chimneys-11827651/) | 5472×3648, whole frame (rooftops in Hastings, England — shown as "Demonstration photograph", never as the demo's service area) |

Every original was checked on its page (photographer, size, licence "Free")
and at full size in the frame used: no recognisable faces, no legible brands,
signage or house numbers. Considered and **rejected**: a roofer on a brick
gable (Pexels 37704246 — the face is recognisable in profile), a near-identical
tile-laying frame (31771165 — the underlay's printed brand repeats across it),
workers in hi-vis on tiles (7788264 and its series — faces, and colours that
fight the palette), US asphalt-shingle installation series (33404248 and
others — wrong roofs for the demo's region, printed underlay brands), a
rooftop photographed with a strimmer (38526919 / 38543041 — not roofing), and
the search results for flat-roof membranes (no individual photo page could be
found and checked) — so the flat-roofs service shows its section drawing.

## Provenance

- `photos.provenance.json`: for each original its page, photographer, licence,
  download address and date, size and **SHA-256**, and every crop and retouch.
- `photos.json`: the crops and sizes the website uses;
  `scripts/process-photos.mjs` turns the originals into `public/photos/`
  (AVIF + WebP at several widths) and writes the photographer, source and
  licence into each file's XMP metadata.
- The originals are kept unchanged outside the repository (the collection's
  git-ignored `masters/roofing-company-section-drawing/` folder).

## Before and after

The demo has no before-and-after views: no genuinely matching pair of the same
roof was available under the same licence, and unrelated photographs are
never presented as one property's transformation. (One project is illustrated by two photographs from one photographer's
series of the same roof being tiled; they are presented as that, not as a
before and after.) The before/after slider is
still part of the design — it appears as soon as an owner pairs two of their
own photos in the dashboard (Projects → a project → Photos → Shows: Before /
After).
