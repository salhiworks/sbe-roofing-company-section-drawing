// The signature of this design: a drawn cross-section through each roof type
// the business works on — the build-up from the covering down to the timbers,
// each layer numbered and named in a legend. It is drawn from the OWNER'S
// words (content.ts → roofTypes.items): a layer named "battens", "membrane",
// "boards", "insulation", "rafters"… is drawn as one, anything else as a plain
// hatched layer. Tabs switch between roof types once the page is interactive;
// without JavaScript every section is shown, one under the other.
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useSite } from '../site/context';
import { flag, list, sheetNo, text } from '../site/model';
import { materialName, MATERIALS } from '../site/palette';

export interface RoofType extends Record<string, unknown> {
  name?: string;
  summary?: string;
  layers?: string;
  pitched?: boolean;
  covering?: string;
}

type Kind = 'slates' | 'tiles' | 'seam' | 'membraneTop' | 'battens' | 'line' | 'boards' | 'insulation' | 'timber' | 'gap' | 'hatch';

/** How a layer is drawn, from its position and its name. */
export function layerKind(name: string, index: number, pitched: boolean): Kind {
  const n = name.toLowerCase();
  if (index === 0) {
    if (!pitched) return 'membraneTop';
    if (/metal|zinc|steel|seam|sheet|copper|alumin/.test(n)) return 'seam';
    if (/tile/.test(n)) return 'tiles';
    return 'slates';
  }
  if (/insulat|wool|foam/.test(n)) return 'insulation';
  if (/batten/.test(n)) return 'battens';
  if (/membrane|underlay|felt|vapou?r|layer|sheet/.test(n)) return 'line';
  if (/board|sarking|deck|ply|osb|lath/.test(n)) return 'boards';
  if (/rafter|joist|truss|purlin|timber/.test(n)) return 'timber';
  if (/gap|ventilat|void|air/.test(n)) return 'gap';
  return 'hatch';
}

const THICKNESS: Record<Kind, number> = { slates: 30, tiles: 34, seam: 26, membraneTop: 12, battens: 16, line: 7, boards: 18, insulation: 46, timber: 62, gap: 16, hatch: 20 };

/** The layers of a roof type: one per non-empty line, at most six. */
export function layersOf(item: RoofType): string[] {
  return (item.layers ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 6);
}

const W = 760; // drawing units along the strip
const TIMBER = '#d8c59b';

function Layer({ kind, y, h, fill, index, hatch }: { kind: Kind; y: number; h: number; fill: string; index: number; hatch: string }) {
  const parts: ReactNode[] = [];
  switch (kind) {
    case 'slates':
    case 'tiles': {
      // Overlapping units, each lying a little steeper than the roof (shingled).
      const len = kind === 'slates' ? 118 : 104;
      const t = kind === 'slates' ? 5 : 9;
      for (let x = -60, i = 0; x < W + 40; x += kind === 'slates' ? 40 : 46, i++) {
        parts.push(<rect key={i} x={x} y={y + h - t - 2} width={len} height={t} transform={`rotate(-8 ${x} ${y + h - 2})`} className="ln" fill={fill} />);
      }
      break;
    }
    case 'seam':
      parts.push(<rect key="s" x={-40} y={y + h - 6} width={W + 80} height={5} className="ln" fill={fill} />);
      for (let x = 30, i = 0; x < W; x += 150, i++) parts.push(<rect key={i} x={x} y={y + 2} width={7} height={h - 6} className="ln" fill={fill} />);
      break;
    case 'membraneTop':
      parts.push(<rect key="m" x={-40} y={y + 1} width={W + 80} height={h - 2} className="ln" fill={fill} />);
      break;
    case 'battens':
      for (let x = 20, i = 0; x < W; x += 64, i++) {
        parts.push(
          <g key={i}>
            <rect x={x} y={y + 1} width={h - 2} height={h - 2} className="ln" fill={TIMBER} />
            <path d={`M${x} ${y + 1}l${h - 2} ${h - 2}M${x + h - 2} ${y + 1}l${-(h - 2)} ${h - 2}`} className="ln-thin" />
          </g>,
        );
      }
      break;
    case 'line':
      parts.push(<rect key="l" x={-40} y={y + 2} width={W + 80} height={h - 4} className="ln" fill="#2a2e31" />);
      parts.push(<path key="d" d={`M-40 ${y + h / 2}H${W + 40}`} className="ln-dash" />);
      break;
    case 'boards':
      parts.push(<rect key="b" x={-40} y={y + 1} width={W + 80} height={h - 2} className="ln" fill={TIMBER} />);
      for (let x = 90, i = 0; x < W; x += 150, i++) parts.push(<path key={i} d={`M${x} ${y + 1}V${y + h - 1}`} className="ln" />);
      parts.push(<path key="g" d={`M-40 ${y + h / 2}H${W + 40}`} className="ln-grain" />);
      break;
    case 'insulation': {
      parts.push(<rect key="r" x={-40} y={y + 1} width={W + 80} height={h - 2} className="ln" fill="#f6f1df" />);
      // The batt symbol: a continuous zigzag of loops between the faces.
      let d = `M-40 ${y + h - 4}`;
      for (let x = -40; x < W + 40; x += 22) d += ` q11 ${-(h - 8)} 22 0`;
      parts.push(<path key="z" d={d} className="ln-thin" fill="none" />);
      break;
    }
    case 'timber':
      parts.push(<rect key="t" x={-40} y={y + 1} width={W + 80} height={h - 2} className="ln" fill={TIMBER} />);
      for (let k = 1; k < 4; k++) {
        const yy = y + (h * k) / 4;
        parts.push(<path key={k} d={`M-40 ${yy} C 140 ${yy - 5}, 300 ${yy + 5}, 460 ${yy} S 700 ${yy - 4}, ${W + 40} ${yy}`} className="ln-grain" fill="none" />);
      }
      break;
    case 'gap':
      parts.push(<rect key="g" x={-40} y={y + 2} width={W + 80} height={h - 4} className="ln-dash" fill="none" />);
      break;
    default:
      parts.push(<rect key="h" x={-40} y={y + 1} width={W + 80} height={h - 2} className="ln" fill={`url(#${hatch})`} />);
  }
  return (
    <g className="rs-layer" data-layer={index + 1} style={{ ['--i' as string]: index }}>
      {parts}
    </g>
  );
}

/** One roof type's section drawing (SVG) — decorative detail; its legend carries the words. */
export function SectionDrawing({ item, titleId }: { item: RoofType; titleId: string }) {
  const pitched = item.pitched !== false;
  const layers = layersOf(item);
  const fill = typeof item.covering === 'string' && MATERIALS.some((m) => m.value === item.covering) ? item.covering : MATERIALS[0].value;
  const kinds = layers.map((l, i) => layerKind(l, i, pitched));
  const tops: number[] = [];
  let y = 0;
  for (const k of kinds) {
    tops.push(y);
    y += THICKNESS[k];
  }
  const depth = y;
  const angle = pitched ? -24 : -2.5;
  // The strip sits across the frame; numbered tags are staggered along it.
  const cx = 360;
  const cy = pitched ? 200 : 196;
  const scale = pitched ? 1.3 : 1.45;
  const tagX = (i: number) => W / 2 + (i - (kinds.length - 1) / 2) * (pitched ? 84 : 74);
  return (
    <svg className="rs-svg" viewBox="0 0 720 420" role="img" aria-labelledby={titleId} focusable="false">
      <defs>
        <pattern id={`${titleId}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0V8" className="ln-thin" />
        </pattern>
        <clipPath id={`${titleId}-clip`}>
          <path d="M40 24 L52 60 L36 100 L50 150 L34 200 L48 250 L36 300 L50 350 L40 396 H680 L692 360 L676 310 L690 260 L674 210 L688 160 L672 110 L686 60 L680 24 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${titleId}-clip)`}>
        <g transform={`translate(${cx} ${cy}) rotate(${angle}) scale(${scale}) translate(${-W / 2} ${-depth / 2})`}>
          {kinds.map((k, i) => (
            <Layer key={i} kind={k} y={tops[i]!} h={THICKNESS[k]} fill={fill} index={i} hatch={`${titleId}-hatch`} />
          ))}
          {kinds.map((k, i) => (
            <g key={`t${i}`} className="rs-tag" transform={`translate(${tagX(i)} ${tops[i]! + THICKNESS[k] / 2}) rotate(${-angle})`}>
              <circle r="13" />
              <text y="4.5" textAnchor="middle">
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      </g>
      {/* The pitch, marked like a drawing: a level line and the angle. */}
      {pitched ? (
        <g className="rs-dim" aria-hidden="true">
          <path d="M440 398 H690" />
          <path d="M440 398 L660 300" />
          <path d="M530 398 A 90 90 0 0 0 522 359" fill="none" />
          <text x="540" y="390">
            pitch
          </text>
        </g>
      ) : (
        <g className="rs-dim" aria-hidden="true">
          <path d="M440 398 H690" />
          <path d="M440 398 L690 387" />
          <text x="440" y="384">
            laid to a fall
          </text>
        </g>
      )}
    </svg>
  );
}

function Panel({ item, index, hidden, panelId, tabId }: { item: RoofType; index: number; hidden: boolean; panelId: string; tabId?: string }) {
  const layers = layersOf(item);
  const titleId = `${panelId}-title`;
  const covering = materialName(item.covering);
  return (
    <div className="rs-panel" id={panelId} role={tabId ? 'tabpanel' : undefined} aria-labelledby={tabId} hidden={hidden} tabIndex={tabId ? 0 : undefined}>
      <figure className="rs-figure">
        <div className="rs-sheet">
          <span className="rs-sheet-no label" aria-hidden="true">
            Section {String.fromCharCode(65 + index)}–{String.fromCharCode(65 + index)}
          </span>
          <p className="visually-hidden" id={titleId}>
            Section drawing through a {(item.name ?? 'roof').toLowerCase()} roof, showing {layers.length} layers from the covering down.
          </p>
          <SectionDrawing item={item} titleId={titleId} />
        </div>
        <figcaption className="rs-caption">
          <h3 className="rs-name">{item.name}</h3>
          {item.summary ? <p className="rs-summary">{item.summary}</p> : null}
          {layers.length ? (
            <ol className="rs-legend" aria-label={`Layers of a ${(item.name ?? 'roof').toLowerCase()} roof, from the top`}>
              {layers.map((l, i) => (
                <li key={i}>
                  <span className="rs-legend-no" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    {l}
                    {i === 0 && covering ? <span className="rs-legend-note"> · drawn in {covering.toLowerCase()}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </figcaption>
      </figure>
    </div>
  );
}

export function RoofSection() {
  const { data } = useSite();
  const v = data.values;
  const items = list<RoofType>(v, 'roofTypes.items').filter((i) => (i.name ?? '').trim());
  const [active, setActive] = useState(0);
  const base = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  if (!flag(v, 'roofTypes.show') || !items.length) return null;
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = items.length - 1;
    const to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };
  return (
    <section className="section roof-section" id="roof-types" aria-labelledby="roof-types-title">
      <div className="rs-head">
        <p className="label">Drawing set · roof types</p>
        <h2 id="roof-types-title" className="display section-title">
          {text(v, 'roofTypes.title') || 'Roof types'}
        </h2>
        {text(v, 'roofTypes.intro') ? <p className="section-intro">{text(v, 'roofTypes.intro')}</p> : null}
      </div>
      {items.length > 1 ? (
        <div className="rs-tabs js-only" role="tablist" aria-label="Roof types">
          {items.map((item, i) => (
            <button
              key={i}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${i}`}
              aria-controls={`${base}-panel-${i}`}
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              className="rs-tab"
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="rs-tab-no" aria-hidden="true">
                {sheetNo(i + 1)}
              </span>
              <span className="rs-tab-name">{item.name}</span>
              <span className="rs-tab-swatch" style={{ background: typeof item.covering === 'string' ? item.covering : undefined }} aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="rs-panels">
        {items.map((item, i) => (
          <Panel key={i} item={item} index={i} hidden={items.length > 1 && i !== active} panelId={`${base}-panel-${i}`} tabId={items.length > 1 ? `${base}-tab-${i}` : undefined} />
        ))}
      </div>
    </section>
  );
}

/** A single roof type's drawing (the flat-roof service page uses the drawing in place of a photograph). */
export function RoofTypeFigure({ match, className }: { match: RegExp; className?: string }) {
  const { data } = useSite();
  const item = list<RoofType>(data.values, 'roofTypes.items').find((i) => match.test(i.name ?? ''));
  const titleId = `fig-${(item?.name ?? 'roof').toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  if (!item) return <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
  return (
    <div className={`${className ?? ''} rs-standalone`}>
      <p className="visually-hidden" id={titleId}>
        Section drawing through a {(item.name ?? 'roof').toLowerCase()}: {layersOf(item).join(', ')}.
      </p>
      <SectionDrawing item={item} titleId={titleId} />
    </div>
  );
}
