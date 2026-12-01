// The top of the home page, laid out like the first sheet of a drawing set:
// the headline across a measured grid, a register of the services beside it,
// and the main photograph framed as a sheet with a title strip.
import { useHref, useSite } from '../site/context';
import { image, sheetNo, text } from '../site/model';
import { PHOTOS } from '../site/photos.generated';
import { MediaPicture } from './Picture';

/** "Every roof is read *before it is repaired.*" → the asterisked words in the accent. */
export function Headline({ text: value }: { text: string }) {
  const parts = value.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
          <em key={i}>{part.slice(1, -1)}</em>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function BundledHero() {
  const { env } = useSite();
  const wide = PHOTOS['hero-slate'];
  const crop = PHOTOS['hero-slate-43'];
  const set = (id: string, widths: readonly number[], ext: string) => widths.map((w) => `${env.base}photos/${id}-${w}.${ext} ${w}w`).join(', ');
  return (
    <picture className="hero-picture">
      <source media="(max-width: 47.99em)" type="image/avif" srcSet={set('hero-slate-43', crop.widths, 'avif')} sizes="calc(100vw - 2rem)" />
      <source media="(max-width: 47.99em)" type="image/webp" srcSet={set('hero-slate-43', crop.widths, 'webp')} sizes="calc(100vw - 2rem)" />
      <source type="image/avif" srcSet={set('hero-slate', wide.widths, 'avif')} sizes="(min-width: 90em) 1340px, calc(100vw - 6rem)" />
      <source type="image/webp" srcSet={set('hero-slate', wide.widths, 'webp')} sizes="(min-width: 90em) 1340px, calc(100vw - 6rem)" />
      <img src={`${env.base}photos/hero-slate-1024.webp`} alt={wide.alt} width={wide.width} height={wide.height} fetchPriority="high" decoding="async" />
    </picture>
  );
}

export function Hero() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'home.heroImage');
  const secondaryLabel = text(v, 'home.secondaryLabel');
  const secondaryRaw = text(v, 'home.secondaryLink');
  // A link to the portfolio waits until there is a project; the roof types anchor until they are shown.
  const secondaryLink =
    (secondaryRaw.startsWith('/projects') && !data.projects.length) || (secondaryRaw === '#roof-types' && v['roofTypes.show'] === false) ? '' : secondaryRaw;
  const intro = text(v, 'home.intro');
  const caption = text(v, 'home.heroCaption');
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-head">
        <div className="hero-text">
          {text(v, 'home.eyebrow') ? (
            <p className="label hero-eyebrow">
              <span className="hero-eyebrow-rule" aria-hidden="true" />
              {text(v, 'home.eyebrow')}
            </p>
          ) : null}
          <h1 id="hero-title" className="display hero-title">
            <Headline text={text(v, 'home.headline') || data.business.name} />
          </h1>
          {intro ? <p className="hero-intro">{intro}</p> : null}
          <div className="hero-actions">
            <a className="button button--accent button--large" href={href('/quote/')}>
              {text(v, 'home.primaryCta') || 'Request an inspection'}
            </a>
            {secondaryLabel && secondaryLink ? (
              <a className="link-arrow" href={secondaryLink.startsWith('/') ? href(secondaryLink) : secondaryLink}>
                {secondaryLabel}
              </a>
            ) : null}
          </div>
        </div>
        {data.services.length ? (
          <nav className="hero-register" aria-labelledby="register-title">
            <h2 id="register-title" className="label">
              Register of services
            </h2>
            <ol>
              {data.services.map((s, i) => (
                <li key={s.slug}>
                  <a href={href(`/services/${s.slug}/`)}>
                    <span className="register-no" aria-hidden="true">
                      {sheetNo(i + 1)}
                    </span>
                    <span className="register-name">{s.name}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>
      <figure className="hero-sheet">
        <div className="hero-frame">
          {own ? <MediaPicture image={own} sizes="(min-width: 90em) 1340px, 100vw" priority className="hero-picture" /> : <BundledHero />}
          <span className="corner corner--tl" aria-hidden="true" />
          <span className="corner corner--tr" aria-hidden="true" />
          <span className="corner corner--bl" aria-hidden="true" />
          <span className="corner corner--br" aria-hidden="true" />
        </div>
        {caption || !own ? (
          <figcaption className="hero-strip">
            <span className="hero-strip-cell label">Sheet 01</span>
            <span className="hero-strip-cell hero-strip-caption">{caption || 'Natural slate in rounded courses, with a vent dormer'}</span>
            {!own ? <span className="hero-strip-cell hero-strip-demo label">Demonstration photograph</span> : null}
          </figcaption>
        ) : null}
      </figure>
    </section>
  );
}
