// Verge & Valley's services and the questions the request form asks for each.
// `service-business-engine setup` installs them in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning.
//
// What a roofer needs to reply, and no more (DESIGN.md, "The business"): the
// service, the kind of property, what the roof is made of (if known), what is
// wrong, roughly how much of the roof is involved, where, and how to reach the
// person. Never access codes, alarm details or when a home is empty; no dates
// to "book", no prices — a request asks for an inspection or a quotation.
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'roofing',
  label: 'Roofing Company',
  contact: { mode: 'email_or_phone', preferred: ['phone', 'email', 'text'] },
  location: { area: 'required', postcode: 'optional', address: 'hidden' },
  description: 'optional',
  urgentNotice: 'If water is coming in now, please phone us as well as sending this request.',
  questions: {
    property_type: {
      kind: 'select',
      label: 'What kind of building is it?',
      required: true,
      options: options(
        ['detached', 'Detached house'],
        ['semi-terraced', 'Semi-detached or terraced house'],
        ['tenement', 'Flat in a tenement or block (shared roof)'],
        ['bungalow', 'Bungalow or cottage'],
        ['commercial', 'Shop, office or other business premises'],
        ['other', 'Something else'],
      ),
    },
    roof_type: {
      kind: 'select',
      label: 'What is the roof covered with?',
      help: '“Not sure” is a fine answer — we confirm it when we look at the roof.',
      options: options(['slate', 'Natural slate'], ['tiles', 'Clay or concrete tiles'], ['flat', 'A flat roof (felt, rubber or fibreglass)'], ['metal', 'Metal sheet or zinc'], ['mixed', 'A mix of these'], ['not-sure', 'Not sure']),
    },
    concern: {
      kind: 'multiSelect',
      label: 'What have you noticed?',
      required: true,
      options: options(
        ['leak', 'A leak or a damp patch inside'],
        ['slipped', 'Slipped, cracked or missing slates or tiles'],
        ['ridge', 'Loose ridge or hip'],
        ['flashing', 'Lead flashing or a valley'],
        ['chimney', 'Something on the chimney'],
        ['moss', 'Moss or debris building up'],
        ['storm', 'Damage after a storm'],
        ['not-sure', 'Something does not look right'],
      ),
    },
    active_leak: { kind: 'yesNo', label: 'Is water coming in at the moment?', required: true, urgentWhen: 'yes' },
    scope: {
      kind: 'select',
      label: 'Roughly how much of the roof is involved?',
      required: true,
      options: options(['small', 'A small area — a few slates or one leak'], ['section', 'One slope, a dormer or a chimney'], ['whole', 'The whole roof'], ['not-sure', 'Not sure yet']),
    },
    storeys: { kind: 'number', label: 'How many storeys does the building have?', unit: 'count', integer: true, min: 1, max: 12 },
    inspection_reason: {
      kind: 'select',
      label: 'Why would you like the roof inspected?',
      required: true,
      options: options(
        ['buying-selling', 'Buying or selling the property'],
        ['leak', 'A leak or a damp patch'],
        ['condition', 'A general check of its condition'],
        ['storm', 'After a storm'],
        ['report', 'A report is needed for insurance or a factor'],
        ['other', 'Something else'],
      ),
    },
    report_photos: { kind: 'yesNo', label: 'Would you like a written report with photographs?' },
    replacement_reason: {
      kind: 'multiSelect',
      label: 'Why are you thinking of replacing the roof?',
      required: true,
      options: options(['worn', 'It is old and worn'], ['repeated-repairs', 'Repeated leaks or repairs'], ['change-covering', 'To change the covering'], ['insulation', 'To improve insulation at the same time'], ['advice', 'I would like advice first']),
    },
    covering_wanted: {
      kind: 'select',
      label: 'What would you like on the new roof?',
      options: options(['same', 'The same as now'], ['slate', 'Natural slate'], ['tiles', 'Clay or concrete tiles'], ['advice', 'I would like advice']),
    },
    roof_age: {
      kind: 'select',
      label: 'Roughly how old is the roof covering?',
      options: options(['under-20', 'Less than 20 years'], ['20-50', '20 to 50 years'], ['over-50', 'More than 50 years'], ['not-sure', 'Not sure']),
    },
    roof_area: {
      kind: 'number',
      label: 'Roughly how large is the roof?',
      help: 'Only if you know it, from plans or a survey. We measure it ourselves.',
      unit: 'area',
      min: 1,
      max: 20000,
    },
    flat_over: {
      kind: 'select',
      label: 'What is the flat roof over?',
      required: true,
      options: options(['extension', 'An extension'], ['garage', 'A garage or outbuilding'], ['dormer', 'A dormer'], ['bay-porch', 'A bay window or porch'], ['shared', 'A shared or commercial roof'], ['other', 'Something else']),
    },
    flat_covering: {
      kind: 'select',
      label: 'What is it covered with now?',
      options: options(['felt', 'Mineral felt'], ['rubber', 'Rubber (EPDM)'], ['fibreglass', 'Fibreglass (GRP)'], ['asphalt', 'Asphalt'], ['not-sure', 'Not sure']),
    },
    chimney_items: {
      kind: 'multiSelect',
      label: 'What needs attention?',
      required: true,
      options: options(
        ['flashing', 'Lead flashing around a chimney'],
        ['pointing', 'Cracked or missing pointing'],
        ['pots-cope', 'Pots, cope or flaunching'],
        ['valleys', 'Lead valleys or gutters'],
        ['dormer-bay', 'Leadwork on a dormer or bay'],
        ['removal', 'Taking a chimney down'],
      ),
    },
    gutter_items: {
      kind: 'multiSelect',
      label: 'Which parts?',
      required: true,
      options: options(['gutters', 'Gutters'], ['downpipes', 'Downpipes'], ['fascias', 'Fascia boards'], ['soffits', 'Soffits'], ['bargeboards', 'Bargeboards on a gable']),
    },
    gutter_problem: {
      kind: 'select',
      label: 'What is happening?',
      options: options(['overflowing', 'Overflowing when it rains'], ['leaking', 'Leaking at the joints'], ['loose', 'Sagging or coming loose'], ['replace', 'Old and due for replacement'], ['cleaning', 'Blocked — needs clearing']),
    },
  },
  services: [
    {
      slug: 'roof-inspections',
      name: 'Roof inspections',
      summary: 'A careful look at the whole roof, and a plain account of what we find.',
      description:
        'An inspection is where most good roofing starts. We look at the covering, the ridge and hips, the valleys and flashings, the chimneys and the gutters — from ladders and, where it is safe, from the roof itself — and we tell you plainly what is sound, what needs attention and what can wait.\n\nIf you ask for one, the findings come as a written report with photographs, which is useful when buying or selling, or when a factor or an insurer asks.\n\n- Covering: slates or tiles, ridge and hips\n- Leadwork, valleys and flashings\n- Chimneys, pots and pointing\n- Gutters, downpipes and roofline\n- Roof space, where it can be reached',
      priceNote: 'Fee confirmed before the visit',
      questions: ['property_type', 'roof_type', 'inspection_reason', 'storeys', 'report_photos'],
    },
    {
      slug: 'roof-repairs',
      name: 'Roof repairs',
      summary: 'Slipped slates, loose ridges, leaks and storm damage, found and put right.',
      description:
        'Most leaks have a small cause: a slipped slate, a cracked ridge joint, a tired piece of lead. We find it first, show you what we found, and repair it with materials that match the rest of the roof.\n\nWhere a repair would only buy a little time, we say so, and explain the alternatives before any work is agreed.\n\n- Slipped, cracked and missing slates or tiles\n- Ridge and hip re-bedding or dry fixing\n- Leak tracing\n- Temporary weatherproofing where it is needed',
      priceNote: 'Quoted after an inspection',
      questions: ['property_type', 'roof_type', 'concern', 'active_leak', 'scope', 'storeys'],
    },
    {
      slug: 'roof-replacement',
      name: 'Roof replacement',
      summary: 'Stripping and re-covering a pitched roof in natural slate or tiles.',
      description:
        'When a roof is past repair, it is replaced from the timbers up: the old covering stripped, the sarking or deck checked and repaired, a breathable membrane and new battens laid, and the roof re-covered — with good existing slates reused where they are sound.\n\nThe quotation sets out each layer, the materials and how the work is planned around the weather, so you can compare it line by line.\n\n- Natural slate and clay or concrete tiles\n- Sarking, membrane and battens\n- Ridges, hips, valleys and leadwork\n- Insulation improvements while the roof is open',
      priceNote: 'Quoted after a survey',
      questions: ['property_type', 'roof_type', 'replacement_reason', 'covering_wanted', 'roof_age', 'roof_area', 'storeys'],
    },
    {
      slug: 'flat-roofs',
      name: 'Flat roofs',
      summary: 'Extensions, garages and dormers re-covered in felt, rubber or fibreglass.',
      description:
        'A flat roof is never quite flat: it needs a fall, sound decking and careful edges and upstands. We look at what is underneath before recommending a covering, and explain the difference between the systems in plain terms.\n\n- Built-up mineral felt\n- Single-ply rubber (EPDM)\n- Fibreglass (GRP)\n- Decking, insulation, trims and outlets',
      priceNote: 'Quoted after an inspection',
      questions: ['flat_over', 'flat_covering', 'active_leak', 'scope', 'roof_area'],
    },
    {
      slug: 'leadwork-and-chimneys',
      name: 'Leadwork & chimneys',
      summary: 'Flashings, valleys, dormers and chimney stacks — the joints of a roof.',
      description:
        'Many leaks start where the roof meets something else: a chimney, a wall, a dormer or a valley. Leadwork there is cut, dressed and fixed by hand to the right thickness for its place; chimney stacks are repointed, re-flaunched or, when no longer needed, taken down and the roof made good.\n\n- Step and cover flashings\n- Lead valleys and gutters\n- Dormer cheeks and bay roofs\n- Chimney repointing, pots and flaunching',
      priceNote: 'Quoted after an inspection',
      questions: ['property_type', 'chimney_items', 'active_leak', 'storeys'],
    },
    {
      slug: 'gutters-and-roofline',
      name: 'Gutters & roofline',
      summary: 'Gutters, downpipes, fascias and soffits that carry water away properly.',
      description:
        'Gutters that overflow or leak soak walls and rot timber. We clear, re-align and re-joint what can be kept, and replace what cannot — in cast iron, aluminium or uPVC to suit the building.\n\n- Gutter clearing and re-aligning\n- Leaking joints and outlets\n- New gutters and downpipes\n- Fascias, soffits and bargeboards',
      priceNote: 'Quoted after a visit',
      questions: ['property_type', 'gutter_items', 'gutter_problem', 'storeys'],
    },
  ],
});

export default niche;
