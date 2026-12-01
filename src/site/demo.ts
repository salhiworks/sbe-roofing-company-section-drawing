// The demo: a complete fictional Verge & Valley, run entirely in the browser by
// the engine's Demo Engine (`npm run dev:demo`, `npm run build:demo`). It makes
// no Supabase or Resend request and is never indexed. Everything here is
// invented: the business, its contact details (a reserved .example domain and
// an Ofcom drama-range Edinburgh number) and the requests. The projects are
// EXAMPLES of how the business presents its work, illustrated with real stock
// photographs (Pexels, PHOTOS.md): they describe only what each photograph
// shows — no client, address, date, "before" state or outcome is claimed.
import type { DemoOptions } from '@profitstudio/service-business-engine/demo';
import { niche } from './niche';
import { PHOTOS, type PhotoId } from './photos.generated';

const base = typeof import.meta.env === 'object' && import.meta.env.BASE_URL ? import.meta.env.BASE_URL : '/';
/** A bundled photo at its largest processed width (the website itself picks the right size). */
const photo = (id: PhotoId, extra: { role?: 'before' | 'after' | 'detail'; pairKey?: number } = {}) => ({
  src: `${base}photos/${id}-${Math.max(...PHOTOS[id].widths)}.webp`,
  alt: PHOTOS[id].alt,
  width: PHOTOS[id].width,
  height: PHOTOS[id].height,
  role: 'detail' as const,
  ...extra,
});

export const demo: DemoOptions = {
  niche,
  storageKey: 'verge-valley-demo',
  // The demo business's own words (the schema's defaults name no business or town).
  content: {
    'home.eyebrow': 'Roofers · Edinburgh and the Lothians',
    'home.intro': 'Slate, tiled and flat roofs across Edinburgh and the Lothians — inspected, repaired and replaced, with a plain account of what we found and a written quotation that sets out every layer of the work.',
    'about.intro': 'Verge & Valley inspects, repairs and replaces roofs on houses, tenements and small commercial buildings across Edinburgh and the Lothians.',
    'areas.intro': 'Most of our work is in Edinburgh and the towns around it. If your street is not listed, ask anyway — we will tell you straight away whether we can help.',
    'footer.note': 'Roof inspections, repairs and replacement in Edinburgh and the Lothians.',
    'seo.description': 'Verge & Valley inspects, repairs and replaces pitched and flat roofs across Edinburgh and the Lothians: slate, tiles, leadwork, chimneys and gutters, with a written quotation before any work.',
  },
  business: {
    name: 'Verge & Valley',
    locale: 'en-GB',
    timezone: 'Europe/London',
    currency: 'GBP',
    units: 'metric',
    countryCode: 'GB',
    email: 'office@verge-and-valley.example',
    phone: '0131 496 0732',
  },
  prices: {
    'roof-inspections': { startingPriceMinor: 15000 },
    'roof-repairs': { startingPriceMinor: null },
    'roof-replacement': { startingPriceMinor: null },
    'flat-roofs': { startingPriceMinor: null },
    'leadwork-and-chimneys': { startingPriceMinor: null },
    'gutters-and-roofline': { startingPriceMinor: null },
  },
  areas: [
    { name: 'Leith', postcodePrefixes: ['EH6'] },
    { name: 'Stockbridge', postcodePrefixes: ['EH3', 'EH4'] },
    { name: 'Morningside', postcodePrefixes: ['EH10'] },
    { name: 'Corstorphine', postcodePrefixes: ['EH12'] },
    { name: 'Portobello', postcodePrefixes: ['EH15'] },
    { name: 'Musselburgh', postcodePrefixes: ['EH21'] },
    { name: 'Dalkeith', postcodePrefixes: ['EH22'] },
  ],
  projects: [
    {
      slug: 'plain-clay-tiles-on-new-battens',
      title: 'Plain clay tiles on new battens',
      summary: 'Example of a re-roof in progress: red plain tiles laid in stepped courses over new timber battens.',
      story:
        'An example of how a re-roof is presented here, illustrated with two stock photographs of the same roof while it was being covered (credited in the starter). They describe the work shown, not a job this business did.\n\nThe photographs show new pale timber battens fixed over a membrane, stacks of red plain tiles set out on them ready to lay, and the finished courses climbing the slope in a stepped edge — each tile overlapping the two below it.',
      services: ['roof-replacement'],
      featured: true,
      images: [photo('tiles-on-battens'), photo('roofer-tiling')],
    },
    {
      slug: 'slate-roof-with-vent-dormers',
      title: 'A slate roof with two small dormers',
      summary: 'Example of slating detail: rounded slates swept around two small shuttered dormers.',
      story:
        'An example illustrated with a stock photograph. Slates laid in rounded courses can be swept around a small dormer instead of meeting it at a hard line; the photograph shows the courses curving into each dormer cheek, with a pale metal apron below each shutter to throw water clear.\n\nDetails like these are what an inspection looks at first: the fixings of the slates around the opening, and the metal at its foot.',
      services: ['roof-inspections'],
      featured: true,
      images: [photo('slate-dormers')],
    },
    {
      slug: 'chimney-stacks-on-a-slate-roof',
      title: 'Chimney stacks on a slate roof',
      summary: 'Example of chimney work: brick stacks with clay pots rising through a grey slate roof.',
      story:
        'An example illustrated with a stock photograph. Where a stack passes through the roof, water is kept out by the flashings at its sides and the pointing and flaunching at its top — the parts that weather first.\n\nThe photograph shows three brick stacks with clay pots above a grey slate roof and a stone balustrade, under an overcast sky.',
      services: ['leadwork-and-chimneys'],
      featured: true,
      images: [photo('chimney-stacks')],
    },
    {
      slug: 'slate-hung-dormer',
      title: 'A slate-hung dormer',
      summary: 'Example of slating detail: a tiny dormer hung with slates, set into curved courses.',
      story:
        'An example illustrated with a stock photograph. The photograph shows blue-grey slates laid in curved courses around a very small dormer whose cheeks are themselves hung with slates, under a gable trimmed in red.',
      services: ['roof-inspections', 'roof-repairs'],
      images: [photo('slate-fishscale')],
    },
    {
      slug: 'roof-stripped-to-its-laths',
      title: 'A roof stripped to its laths',
      summary: 'Example of a replacement under way: the old covering removed, the laths and the chimney exposed.',
      story:
        'An example illustrated with a stock photograph. Before a roof is re-covered, the old covering comes off and the timbers underneath can be checked and repaired.\n\nThe photograph shows a pitched roof stripped back to its timber laths, a rendered chimney stack with a cap, a metal gutter along the eaves and a ladder against them.',
      services: ['roof-replacement'],
      images: [photo('stripped-roof')],
    },
    {
      slug: 'tiled-eaves-in-the-rain',
      title: 'Tiled eaves in the rain',
      summary: 'Example of roofline work: rain running off clay tiles into the gutter at the eaves.',
      story:
        'An example illustrated with a stock photograph. A gutter only works if it is clear, falls to its outlet and has sound joints; the photograph shows rain running down red clay tiles and dripping from the eaves into the gutter below.',
      services: ['gutters-and-roofline'],
      images: [photo('eaves-rain')],
    },
  ],
  leads: [
    { name: 'Morven Example', service: 'roof-repairs', ageHours: 2, status: 'new', area: 'Leith', seen: false, note: 'Damp patch on the top-floor ceiling after the weekend’s wind.' },
    { name: 'Callum Sample', service: 'roof-inspections', ageHours: 26, status: 'contacted', area: 'Morningside' },
    { name: 'Isla Fictional', service: 'roof-replacement', ageHours: 80, status: 'quote_sent', estimatedValueMinor: 1450000, area: 'Portobello' },
    { name: 'Harbour Street Owners (demo)', service: 'gutters-and-roofline', ageHours: 170, status: 'won', estimatedValueMinor: 186000, area: 'Musselburgh' },
  ],
  owner: { email: 'owner@verge-and-valley.example', password: 'valley-demo' },
};

export default demo;
