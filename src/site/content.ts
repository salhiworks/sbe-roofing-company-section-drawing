// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any careful roofing
// firm: no business name, no town, no certification, warranty or guarantee
// (the demo's Verge-&-Valley-and-Edinburgh words are in demo.ts). Bounded on
// purpose: the owner changes content, never the layout. Field ids are
// permanent — rename a label, never an id. See CUSTOMIZE.md.
import { defineSiteContent } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT, MATERIALS } from './palette';

const MATERIAL_OPTIONS = MATERIALS.map(({ value, label }) => ({ value, label }));
const ACCENT_OPTIONS = ACCENTS.map(({ value, label }) => ({ value, label }));

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: ACCENT_OPTIONS, help: 'Buttons, links and the highlighted parts of the roof drawing. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Roofing · slate, tile & flat', maxLength: 40, required: true, help: 'Shown beside your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Roof inspections, repairs and replacement', maxLength: 70, help: 'For example your trade and your area.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Every roof is read *before it is repaired.*', maxLength: 70, required: true, help: 'Put a few words between *asterisks* to set them in the accent colour.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'Pitched and flat roofs inspected, repaired and replaced — with a plain account of what we found, and a written quotation that sets out every layer of the work.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Main photo', default: null, aspect: '21:9 (wide)', help: 'Landscape, at least 2400 px wide: a roof you worked on. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.heroCaption', type: 'text', label: 'Main photo: caption', default: '', maxLength: 90, help: 'A few words on what the photo shows, e.g. “Natural slate re-roof, Portobello”. Leave empty to hide it.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Request an inspection', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'Roof types we work on', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '#roof-types', allow: ['path', 'anchor'] },
      ],
    },
    {
      id: 'roofTypes',
      label: 'Roof types (the section drawing)',
      description: 'The drawn cross-sections on the home page: one tab per roof type, its layers from the top down. The drawing is made from your words: a layer named “battens”, “membrane”, “boards”, “insulation” or “rafters” is drawn as one.',
      fields: [
        { id: 'roofTypes.show', type: 'toggle', label: 'Show the roof types', default: true },
        { id: 'roofTypes.title', type: 'text', label: 'Title', default: 'Roof types, in section', maxLength: 60 },
        { id: 'roofTypes.intro', type: 'longText', label: 'Introduction', default: 'A roof is a build-up of layers, and most problems start in one of them. This is what sits under each kind of covering we work on.', maxLength: 300 },
        {
          id: 'roofTypes.items',
          type: 'list',
          label: 'Roof types',
          itemLabel: 'Roof type',
          maxItems: 4,
          fields: [
            { id: 'name', type: 'text', label: 'Name', default: 'Roof type', maxLength: 32, required: true },
            { id: 'summary', type: 'longText', label: 'Short description', default: '', maxLength: 240 },
            { id: 'layers', type: 'longText', label: 'Layers, top to bottom (one per line, up to six)', default: '', maxLength: 300 },
            { id: 'pitched', type: 'toggle', label: 'Draw as a pitched roof', default: true },
            { id: 'covering', type: 'color', label: 'Colour of the covering', default: MATERIALS[0].value, options: MATERIAL_OPTIONS },
          ],
          default: [
            {
              name: 'Natural slate',
              summary: 'Slates nailed through sarking boards, the traditional Scottish way: long-lived when the fixings, the lead and the ridge are looked after.',
              layers: 'Natural slate, nailed\nBreathable membrane\nSarking boards\nRafters\nInsulation between rafters',
              pitched: true,
              covering: '#5b646c',
            },
            {
              name: 'Clay & concrete tiles',
              summary: 'Interlocking or plain tiles hung on battens, with counter-battens to let the membrane drain and breathe.',
              layers: 'Clay or concrete tiles\nTiling battens\nCounter-battens\nBreathable membrane\nRafters\nInsulation between rafters',
              pitched: true,
              covering: '#a24a2e',
            },
            {
              name: 'Flat roof',
              summary: 'A waterproof layer over insulation and a sound deck, laid to a fall so that water always leaves.',
              layers: 'Membrane or felt layers\nRigid insulation board\nVapour control layer\nTimber deck\nJoists laid to a fall',
              pitched: false,
              covering: '#2a2e31',
            },
            {
              name: 'Standing-seam metal',
              summary: 'Long metal trays joined by raised seams: light, and suited to low pitches, dormers and bays.',
              layers: 'Standing-seam metal sheet\nSeparating underlay\nBoard deck\nVentilated gap\nRafters',
              pitched: true,
              covering: '#a7b0b4',
            },
          ],
        },
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.servicesTitle', type: 'text', label: 'Services: title', default: 'What we do', maxLength: 60 },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'Six kinds of roofing work, from a single slipped slate to a complete re-roof.', maxLength: 300 },
        { id: 'home.workTitle', type: 'text', label: 'Projects: title', default: 'Roofs on record', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Projects: introduction', default: 'Slate, tile, leadwork and gutters — each shown with what was done and why.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How a quotation works: title', default: 'From request to quotation', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How a quotation works: steps',
          itemLabel: 'Step',
          maxItems: 5,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'You tell us about the roof', body: 'The request form takes a few minutes: what the building is, what you have noticed and how to reach you. It commits you to nothing.' },
            { title: 'We look at it', body: 'We reply to arrange an inspection, or to ask for a few photos first if that is enough to advise you.' },
            { title: 'You receive a written quotation', body: 'What we found, what we recommend, each layer of the work, the materials and the price — to read in your own time.' },
            { title: 'You decide', body: 'Work is planned only once you accept the quotation. Until then nothing is agreed and nothing is owed.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us what the roof is doing.', maxLength: 60 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A request is not a booking and not a price. It starts the conversation; you decide once you have the written quotation.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'Roofers who explain the roof.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We inspect, repair and replace pitched and flat roofs on houses, tenements and small commercial buildings.', maxLength: 400 },
        { id: 'about.body', type: 'longText', label: 'Text', default: 'A roof is out of sight until it fails, so most people have to take a roofer’s word for what is wrong. We would rather you did not have to: we show you what we found, in photographs where we can, and explain what each option involves.\n\nWe prefer repairing to replacing when a repair is sound, and we say so when it is not. When a roof does need replacing, the quotation sets out every layer, so you know what you are paying for and can compare it fairly.', maxLength: 2000 },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '3:4 (upright)', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'Look before quoting', body: 'A price is given after we have seen the roof, or good photographs of it — not from a description over the phone.' },
            { title: 'Show what we found', body: 'Photographs of the problem and a plain explanation of the cause, so you can judge the advice for yourself.' },
            { title: 'Repair when it is sound to', body: 'Replacement only when a repair would not last; when both are reasonable, we explain both.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we work', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'If your street is not listed, ask anyway — we will tell you straight away whether we can help.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '3:2', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to an inspection or a quotation is the request form. For anything else, call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 5 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Is sending a request the same as booking?', answer: 'No. The form asks for an inspection or a quotation. Nothing is booked and no price is agreed until you have read the written quotation and accepted it.' },
            { question: 'I don’t know what my roof is made of. Does that matter?', answer: 'Not at all. Choose “Not sure” — we confirm the covering and its condition when we look at the roof.' },
            { question: 'Will you tell me if a repair is enough?', answer: 'Yes. When a repair is sound we recommend it; when it would only buy a little time, we explain why and what the alternatives cost.' },
            { question: 'Can you quote for a shared roof?', answer: 'Yes. For a tenement or a block, we can quote for the owners together or through the factor, with the report a factor usually asks for.' },
            { question: 'What happens if water is coming in now?', answer: 'Please phone as well as sending the form. The form says so too when you tell it water is coming in.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area (and postcode, if you give it), your answers about the roof and any description. We use them only to reply to you, to inspect the roof if you ask us to, and to prepare a quotation.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Roof inspections, repairs and replacement.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Roof inspections, repairs and replacement for pitched and flat roofs: slate, tiles, leadwork, chimneys and gutters, with a written quotation before any work.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
