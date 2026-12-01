// Verge & Valley's colours. Two kinds, on purpose:
//  - ACCENTS colour buttons, links and the active parts of the roof section.
//    Each keeps white text readable on it and is readable as text on the
//    drafting paper and the darker panel (WCAG AA, ≥ 4.5:1; ratios below were
//    measured, DESIGN.md "Colour"). `onDark` is its lighter partner for the
//    dark slate bands (≥ 5:1 on #1b2226). The owner picks one in the dashboard
//    and cannot pick anything else.
//  - MATERIALS are the colours of roof coverings in the section drawing: shown
//    as filled shapes and swatches, never as text, so any of them is safe.

export const ACCENTS = [
  { value: '#a2461c', label: 'Copper', onDark: '#c08165' }, // 5.47:1 on paper, 4.90 on panel, 6.12 white text
  { value: '#2e5269', label: 'Lead blue', onDark: '#7d94a2' }, // 7.42 / 6.65 / 8.31
  { value: '#3f5c3d', label: 'Lichen green', onDark: '#849783' }, // 6.67 / 5.98 / 7.47
  { value: '#9a3324', label: 'Tile red', onDark: '#c08177' }, // 6.53 / 5.85 / 7.31
  { value: '#3a4247', label: 'Graphite', onDark: '#8d9194' }, // 9.14 / 8.19 / 10.24
] as const;

export const MATERIALS = [
  { value: '#5b646c', label: 'Blue-grey slate' },
  { value: '#a24a2e', label: 'Clay red' },
  { value: '#8a8984', label: 'Concrete grey' },
  { value: '#8e979c', label: 'Lead grey' },
  { value: '#a7b0b4', label: 'Zinc' },
  { value: '#2a2e31', label: 'Black membrane' },
  { value: '#b26b3f', label: 'Copper' },
] as const;

export const DEFAULT_ACCENT = ACCENTS[0].value;

/** The approved accent for a stored value (an unknown value gets the default). */
export function accentOf(value: unknown): (typeof ACCENTS)[number] {
  return ACCENTS.find((a) => a.value === value) ?? ACCENTS[0];
}

/** The material's name for a swatch value (or null for a value the design does not know). */
export function materialName(value: unknown): string | null {
  return MATERIALS.find((m) => m.value === value)?.label ?? null;
}

/** A darker shade of an approved accent for hover and pressed states. */
export function accentHover(value: string): string {
  const n = parseInt(value.slice(1), 16);
  const ch = (shift: number) => Math.round(((n >> shift) & 255) * 0.8);
  return `#${[16, 8, 0].map((s) => ch(s).toString(16).padStart(2, '0')).join('')}`;
}
