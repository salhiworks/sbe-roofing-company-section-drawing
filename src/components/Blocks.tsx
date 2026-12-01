import { useState, type ReactNode } from 'react';
import { currencyExponent, formatMoney, type Business, type ProjectImage, type ProjectSummary, type Service } from '@profitstudio/service-business-engine';
import { useHref, useMounted, useSite } from '../site/context';
import { coverImage, imagePairs, list, monthLabel, paragraphs, sheetNo, text } from '../site/model';
import type { PhotoId } from '../site/photos.generated';
import { BundledPicture, MediaPicture } from './Picture';
import { RoofTypeFigure } from './RoofSection';

/** The bundled photograph for each default service (used until the owner uploads one). */
export const SERVICE_PHOTOS: Record<string, PhotoId> = {
  'roof-inspections': 'slate-mansard',
  'roof-repairs': 'mossy-roof',
  'roof-replacement': 'roofer-tiling',
  'leadwork-and-chimneys': 'chimney-stacks',
  'gutters-and-roofline': 'eaves-rain',
};
/** Services shown with a section drawing instead of a photograph (no fitting stock photograph: DESIGN.md). */
const SERVICE_DRAWINGS: Record<string, RegExp> = { 'flat-roofs': /flat/i };

export function ServiceImage({ service, sizes, priority, className }: { service: Service; sizes: string; priority?: boolean; className?: string }) {
  if (service.image) return <MediaPicture image={service.image} sizes={sizes} priority={priority} className={className} />;
  const bundled = SERVICE_PHOTOS[service.slug];
  if (bundled) return <BundledPicture id={bundled} sizes={sizes} priority={priority} className={className} />;
  const drawing = SERVICE_DRAWINGS[service.slug];
  if (drawing) return <RoofTypeFigure match={drawing} className={className} />;
  return <div className={`${className ?? ''} picture-blank`} aria-hidden="true" />;
}

/** "From £150", or null without a price or a currency. */
export function priceOf(service: Service, business: Business): string | null {
  if (service.startingPriceMinor === null || !business.currency) return null;
  const major = service.startingPriceMinor / 10 ** currencyExponent(business.currency);
  const label = Number.isInteger(major)
    ? new Intl.NumberFormat(business.locale || 'en-GB', { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(major)
    : formatMoney(service.startingPriceMinor, business.currency, business.locale);
  return `From ${label}`;
}

/** The services as a set of drawing sheets: number, photo (or drawing), name, summary, how it is quoted. */
export function ServiceSheets({ services, headingLevel = 3 }: { services: Service[]; headingLevel?: 2 | 3 }) {
  const { data } = useSite();
  const href = useHref();
  if (!services.length) return <p className="empty">Services will appear here once they are published.</p>;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <ul className="sheets">
      {services.map((s) => {
        const n = data.services.findIndex((x) => x.slug === s.slug) + 1;
        const price = priceOf(s, data.business);
        return (
          <li key={s.slug} className="sheet-card">
            <a href={href(`/services/${s.slug}/`)} className="sheet-link">
              <span className="sheet-top label">
                <span>Sheet {sheetNo(n || 1)}</span>
                <span className="sheet-arrow" aria-hidden="true" />
              </span>
              <ServiceImage service={s} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" className="sheet-image" />
              <Heading className="sheet-name">{s.name}</Heading>
              {s.summary ? <p className="sheet-summary">{s.summary}</p> : null}
              <span className="sheet-foot">
                <span className="label">Quotation</span>
                <span>{[price, s.priceNote].filter(Boolean).join(' · ') || 'On request'}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function ProjectMeta({ project }: { project: ProjectSummary }) {
  const { data } = useSite();
  const month = monthLabel(project.completedMonth, data.business.locale);
  const parts = [project.place, month].filter(Boolean);
  return parts.length ? <p className="meta">{parts.join(' · ')}</p> : null;
}

/** A project as a record row (home) or a card (lists): photo, title, the services, its metadata. */
export function ProjectCard({ project, sizes, headingLevel = 3, variant = 'card', index }: { project: ProjectSummary; sizes: string; headingLevel?: 2 | 3; variant?: 'card' | 'record'; index?: number }) {
  const { data } = useSite();
  const href = useHref();
  const cover = coverImage(project);
  const hasPair = imagePairs(project.images).pairs.length > 0;
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <article className={`project-${variant}`}>
      <a href={href(`/projects/${project.slug}/`)} className="project-link">
        <div className="project-image">
          {cover ? <MediaPicture image={cover} sizes={sizes} alt="" /> : <div className="picture-blank" aria-hidden="true" />}
          <span className="project-tags" aria-hidden="true">
            {hasPair ? <span className="tag">Before / after</span> : null}
            {data.mode !== 'live' ? <span className="tag tag--quiet">Demonstration</span> : null}
          </span>
        </div>
        <div className="project-text">
          {index !== undefined ? (
            <span className="label project-no" aria-hidden="true">
              Record {sheetNo(index + 1)}
            </span>
          ) : null}
          <Heading className="project-title">{project.title}</Heading>
          {variant === 'record' && project.summary ? <p className="project-summary">{project.summary}</p> : null}
          {project.services.length ? <p className="project-services">{project.services.map((s) => s.name).join(' · ')}</p> : null}
        </div>
      </a>
      <ProjectMeta project={project} />
    </article>
  );
}

/**
 * Before and after, side by side as built. Once the page is interactive it
 * becomes one frame with a slider (a native range input: keyboard and screen
 * reader friendly). Only for a genuine pair the owner uploads — the bundled
 * demonstration projects have none.
 */
export function BeforeAfter({ before, after, sizes }: { before: ProjectImage; after: ProjectImage; sizes: string }) {
  const mounted = useMounted();
  const [split, setSplit] = useState(50);
  if (!mounted) {
    return (
      <div className="before-after before-after--static">
        <figure>
          <MediaPicture image={before} sizes={sizes} />
          <figcaption className="label">Before</figcaption>
        </figure>
        <figure>
          <MediaPicture image={after} sizes={sizes} />
          <figcaption className="label">After</figcaption>
        </figure>
      </div>
    );
  }
  return (
    <figure className="before-after before-after--slider" style={{ ['--split' as string]: `${split}%` }}>
      <div className="before-after-frame">
        <MediaPicture image={after} sizes={sizes} className="before-after-after" />
        <MediaPicture image={before} sizes={sizes} className="before-after-before" />
        <span className="before-after-label before-after-label--before label" aria-hidden="true">
          Before
        </span>
        <span className="before-after-label before-after-label--after label" aria-hidden="true">
          After
        </span>
        <span className="before-after-handle" aria-hidden="true" />
      </div>
      <label className="before-after-control">
        <span className="visually-hidden">Compare before and after: percentage of the before photo shown</span>
        <input type="range" min={0} max={100} step={1} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-valuetext={`${split}% before, ${100 - split}% after`} />
      </label>
      <figcaption className="visually-hidden">
        Before: {before.alt}. After: {after.alt}.
      </figcaption>
    </figure>
  );
}

/** How a request becomes a quotation: a chain of numbered stations, like a dimension line. */
export function Process() {
  const { data } = useSite();
  const steps = list<{ title?: string; body?: string }>(data.values, 'process.steps').filter((s) => (s.title ?? '').trim());
  if (!steps.length) return null;
  return (
    <section className="section process" aria-labelledby="process-title">
      <div className="section-head">
        <p className="label">Procedure</p>
        <h2 id="process-title" className="display section-title">
          {text(data.values, 'process.title') || 'From request to quotation'}
        </h2>
      </div>
      <ol className="chain" style={{ ['--steps' as string]: steps.length }}>
        {steps.map((s, i) => (
          <li key={i} className="chain-step">
            <span className="chain-node" aria-hidden="true">
              {sheetNo(i + 1)}
            </span>
            <h3>{s.title}</h3>
            {s.body ? <p>{s.body}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Faq({ headingId = 'faq-title' }: { headingId?: string }) {
  const { data } = useSite();
  const items = list<{ question?: string; answer?: string }>(data.values, 'faq.items').filter((q) => (q.question ?? '').trim());
  if (!items.length) return null;
  return (
    <section className="section faq" aria-labelledby={headingId}>
      <div className="faq-head">
        <p className="label">Notes</p>
        <h2 id={headingId} className="display section-title">
          {text(data.values, 'faq.title') || 'Questions'}
        </h2>
      </div>
      <div className="faq-list">
        {items.map((q, i) => (
          <details key={i} className="faq-item">
            <summary>
              <span className="faq-no" aria-hidden="true">
                {sheetNo(i + 1)}
              </span>
              <span>{q.question}</span>
            </summary>
            {paragraphs(q.answer ?? '').map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingBand({ title, body, service }: { title?: string; body?: string; service?: string }) {
  const { data } = useSite();
  const href = useHref();
  const heading = title ?? text(data.values, 'home.closingTitle');
  const copy = body ?? text(data.values, 'home.closingBody');
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="closing-inner">
        <h2 id="closing-title" className="display closing-title">
          {heading || 'Tell us what the roof is doing.'}
        </h2>
        <div className="closing-side">
          {copy ? <p>{copy}</p> : null}
          <a className="button button--light button--large" href={href(service ? `/quote/?service=${encodeURIComponent(service)}` : '/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request an inspection'}
          </a>
        </div>
      </div>
    </section>
  );
}

export function PageHead({ label, title, intro, children }: { label?: ReactNode; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="page-head">
      {label ? <div className="label page-label">{label}</div> : null}
      <h1 className="display page-title">{title}</h1>
      {intro ? <p className="page-intro">{intro}</p> : null}
      {children}
    </header>
  );
}
