import { useState } from 'react';
import { useHref, useMounted, useSite } from '../site/context';
import { image, imagePairs, list, monthLabel, paragraphs, sheetNo, splitDescription, text } from '../site/model';
import { BundledPicture, MediaPicture } from '../components/Picture';
import { BeforeAfter, ClosingBand, Faq, PageHead, Process, ProjectCard, ServiceImage, ServiceSheets, priceOf } from '../components/Blocks';
import { Hero } from '../components/Hero';
import { RoofSection } from '../components/RoofSection';
import { telHref } from '../components/Layout';

// ---- Home -------------------------------------------------------------------

export function HomePage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const featured = data.projects.filter((p) => p.featured);
  const work = (featured.length ? featured : data.projects).slice(0, 3);
  return (
    <>
      <Hero />
      <section className="section" aria-labelledby="services-title">
        <div className="section-head section-head--split">
          <div>
            <p className="label">Services</p>
            <h2 id="services-title" className="display section-title">
              {text(v, 'home.servicesTitle') || 'What we do'}
            </h2>
          </div>
          {text(v, 'home.servicesIntro') ? <p className="section-intro">{text(v, 'home.servicesIntro')}</p> : null}
        </div>
        <ServiceSheets services={data.services} />
      </section>
      <RoofSection />
      {work.length ? (
        <section className="section" aria-labelledby="work-title">
          <div className="section-head section-head--split">
            <div>
              <p className="label">Projects</p>
              <h2 id="work-title" className="display section-title">
                {text(v, 'home.workTitle') || 'Roofs on record'}
              </h2>
            </div>
            {text(v, 'home.workIntro') ? <p className="section-intro">{text(v, 'home.workIntro')}</p> : null}
          </div>
          <div className="records">
            {work.map((p, i) => (
              <ProjectCard key={p.slug} project={p} variant="record" index={i} sizes="(min-width: 64em) 42vw, 100vw" />
            ))}
          </div>
          {data.projects.length > work.length ? (
            <p className="section-more">
              <a className="link-arrow" href={href('/projects/')}>
                All projects
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
      <Process />
      {data.areas.length ? (
        <section className="areas-band" aria-labelledby="areas-band-title">
          <div className="areas-band-inner">
            <h2 id="areas-band-title" className="label">
              {text(v, 'areas.title') || 'Where we work'}
            </h2>
            <ul className="areas-band-list">
              {data.areas.map((a) => (
                <li key={a.name}>{a.name}</li>
              ))}
            </ul>
            <a className="link-arrow link-arrow--light" href={href('/areas/')}>
              Service areas
            </a>
          </div>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- Services ---------------------------------------------------------------

export function ServicesPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead label="Services" title={text(data.values, 'home.servicesTitle') || 'What we do'} intro={text(data.values, 'home.servicesIntro')} />
      <section className="section section--flush" aria-label="All services">
        <ServiceSheets services={data.services} headingLevel={2} />
      </section>
      <Process />
      <ClosingBand />
    </>
  );
}

export function ServicePage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const index = data.services.findIndex((s) => s.slug === slug);
  const service = data.services[index];
  if (!service) return <NotFoundPage />;
  const price = priceOf(service, data.business);
  const { prose, included } = splitDescription(service.description);
  const related = data.projects.filter((p) => p.services.some((s) => s.slug === slug)).slice(0, 2);
  const others = data.services.filter((s) => s.slug !== slug);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/services/')}>Services</a>
          </li>
          <li aria-current="page">{service.name}</li>
        </ol>
      </nav>
      <section className="service-hero" aria-labelledby="service-title">
        <div className="service-hero-text">
          <p className="label">Sheet {sheetNo(index + 1)}</p>
          <h1 id="service-title" className="display page-title">
            {service.name}
          </h1>
          {service.summary ? <p className="page-intro">{service.summary}</p> : null}
          <dl className="spec">
            {price ? (
              <div>
                <dt className="label">Price</dt>
                <dd>{price}</dd>
              </div>
            ) : null}
            <div>
              <dt className="label">Quotation</dt>
              <dd>{service.priceNote || 'On request'}</dd>
            </div>
            <div>
              <dt className="label">Request</dt>
              <dd>Not a booking — you decide after the quotation</dd>
            </div>
          </dl>
          <a className="button button--accent button--large" href={href(`/quote/?service=${encodeURIComponent(service.slug)}`)}>
            Ask about {service.name.toLowerCase()}
          </a>
        </div>
        <div className="service-hero-media">
          <ServiceImage service={service} sizes="(min-width: 64em) 48vw, 100vw" priority className="service-hero-image" />
        </div>
      </section>
      {prose.length || included.length ? (
        <section className="section service-body" aria-label={`About ${service.name.toLowerCase()}`}>
          <div className="prose">
            {prose.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {included.length ? (
            <div className="checklist">
              <h2 className="label">Included</h2>
              <ul>
                {included.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section-head">
            <p className="label">Projects</p>
            <h2 id="related-title" className="display section-title">
              {service.name}: on record
            </h2>
          </div>
          <div className="cards">
            {related.map((p) => (
              <ProjectCard key={p.slug} project={p} sizes="(min-width: 64em) 44vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      {others.length ? (
        <section className="section" aria-labelledby="others-title">
          <div className="section-head">
            <p className="label">Services</p>
            <h2 id="others-title" className="display section-title">
              Other services
            </h2>
          </div>
          <ServiceSheets services={others} />
        </section>
      ) : null}
      <ClosingBand service={service.slug} />
    </>
  );
}

// ---- Projects ---------------------------------------------------------------

export function ProjectsPage() {
  const { data } = useSite();
  const mounted = useMounted();
  const [filter, setFilter] = useState<string | null>(null);
  const used = data.services.filter((s) => data.projects.some((p) => p.services.some((ps) => ps.slug === s.slug)));
  const shown = filter ? data.projects.filter((p) => p.services.some((s) => s.slug === filter)) : data.projects;
  return (
    <>
      <PageHead label="Projects" title={text(data.values, 'home.workTitle') || 'Roofs on record'} intro={text(data.values, 'home.workIntro')}>
        {data.mode !== 'live' ? <p className="demo-note">Demonstration projects — illustrated with stock photographs, not this business’s own work.</p> : null}
      </PageHead>
      {mounted && used.length > 1 ? (
        <div className="filters" role="group" aria-label="Show projects by service">
          <button type="button" className="chip" aria-pressed={filter === null} onClick={() => setFilter(null)}>
            All
          </button>
          {used.map((s) => (
            <button key={s.slug} type="button" className="chip" aria-pressed={filter === s.slug} onClick={() => setFilter(s.slug)}>
              {s.name}
            </button>
          ))}
        </div>
      ) : null}
      <p className="visually-hidden" role="status">
        {mounted ? `${shown.length} ${shown.length === 1 ? 'project' : 'projects'} shown` : ''}
      </p>
      {shown.length ? (
        <div className="cards cards--page">
          {shown.map((p, i) => (
            <ProjectCard key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" headingLevel={2} index={data.projects.indexOf(p) >= 0 ? data.projects.indexOf(p) : i} />
          ))}
        </div>
      ) : (
        <p className="empty">Projects will appear here once they are published.</p>
      )}
      <ClosingBand />
    </>
  );
}

export function ProjectPage({ slug }: { slug: string }) {
  const { data } = useSite();
  const href = useHref();
  const project = data.project && data.project.slug === slug ? data.project : null;
  const summary = data.projects.find((p) => p.slug === slug);
  if (!project) return summary ? <LoadingPage /> : <NotFoundPage />;
  const { pairs, others } = imagePairs(project.images);
  const cover = pairs[0]?.after ?? others[0] ?? null;
  const gallery = pairs.length ? others : others.slice(1);
  const month = monthLabel(project.completedMonth, data.business.locale);
  const more = data.projects.filter((p) => p.slug !== slug).slice(0, 3);
  const number = data.projects.findIndex((p) => p.slug === slug);
  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href={href('/projects/')}>Projects</a>
          </li>
          <li aria-current="page">{project.title}</li>
        </ol>
      </nav>
      <PageHead label={number >= 0 ? `Record ${sheetNo(number + 1)}` : 'Project'} title={project.title} intro={project.summary ?? undefined}>
        {data.mode !== 'live' ? <p className="demo-note">Demonstration project — stock photographs, not this business's own work.</p> : null}
      </PageHead>
      {cover ? (
        <figure className="project-cover-sheet">
          <MediaPicture image={cover} sizes="(min-width: 90em) 1340px, 100vw" priority className="project-cover" />
        </figure>
      ) : null}
      <section className="section project-body" aria-label="The project">
        <div className="prose">
          {paragraphs(project.story ?? '').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <dl className="spec spec--column">
          {project.place ? (
            <div>
              <dt className="label">Place</dt>
              <dd>{project.place}</dd>
            </div>
          ) : null}
          {month ? (
            <div>
              <dt className="label">Completed</dt>
              <dd>{month}</dd>
            </div>
          ) : null}
          {project.services.length ? (
            <div>
              <dt className="label">Services</dt>
              <dd>
                <ul className="plain-list">
                  {project.services.map((s) => (
                    <li key={s.slug}>
                      <a href={href(`/services/${s.slug}/`)}>{s.name}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ) : null}
        </dl>
      </section>
      {pairs.length ? (
        <section className="section" aria-labelledby="before-after-title">
          <div className="section-head">
            <h2 id="before-after-title" className="display section-title">
              Before and after
            </h2>
          </div>
          {pairs.map((pair, i) => (
            <BeforeAfter key={i} before={pair.before} after={pair.after} sizes="(min-width: 80em) 1200px, 100vw" />
          ))}
        </section>
      ) : null}
      {gallery.length ? (
        <section className="section" aria-label="More photographs">
          <div className="gallery-head" aria-hidden="true">
            <span className="label">Details</span>
            <span className="label">
              {gallery.length} {gallery.length === 1 ? 'photograph' : 'photographs'}
            </span>
          </div>
          {/* The layout follows the count: one photograph spans the sheet, two sit side by side, an odd
              number leads with one wide detail and pairs the rest — never a half-empty row. */}
          <div className={`gallery ${gallery.length === 1 ? 'gallery--single' : gallery.length % 2 ? 'gallery--odd' : 'gallery--even'}`}>
            {gallery.map((img, i) => (
              <div key={i} className="gallery-item">
                <MediaPicture
                  image={img}
                  sizes={gallery.length % 2 === 1 && i === 0 ? '(min-width: 90em) 1340px, 100vw' : '(min-width: 90em) 660px, (min-width: 40em) 48vw, 100vw'}
                  className="gallery-image"
                />
                <span className="label gallery-no" aria-hidden="true">
                  Detail {sheetNo(i + 1)}
                </span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      {more.length ? (
        <section className="section" aria-labelledby="more-title">
          <div className="section-head">
            <h2 id="more-title" className="display section-title">
              More projects
            </h2>
          </div>
          <div className="cards">
            {more.map((p) => (
              <ProjectCard key={p.slug} project={p} sizes="(min-width: 64em) 30vw, (min-width: 40em) 46vw, 100vw" />
            ))}
          </div>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

// ---- About, areas, contact, privacy -----------------------------------------

export function AboutPage() {
  const { data } = useSite();
  const v = data.values;
  const own = image(v, 'about.image');
  const principles = list<{ title?: string; body?: string }>(v, 'about.principles').filter((p) => (p.title ?? '').trim());
  return (
    <>
      <PageHead label="About" title={text(v, 'about.title')} intro={text(v, 'about.intro')} />
      <section className="section about-body" aria-label="About the business">
        <figure className="about-figure">
          {own ? <MediaPicture image={own} sizes="(min-width: 64em) 36vw, 100vw" className="about-image" /> : <BundledPicture id="stripped-roof" sizes="(min-width: 64em) 36vw, 100vw" className="about-image" />}
          {!own ? <figcaption className="label">Demonstration photograph</figcaption> : null}
        </figure>
        <div className="prose prose--large">
          {paragraphs(text(v, 'about.body')).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </section>
      {principles.length ? (
        <section className="section" aria-labelledby="principles-title">
          <div className="section-head">
            <p className="label">General notes</p>
            <h2 id="principles-title" className="display section-title">
              How we work
            </h2>
          </div>
          <ol className="notes">
            {principles.map((p, i) => (
              <li key={i}>
                <span className="notes-no" aria-hidden="true">
                  {i + 1}.
                </span>
                <div>
                  <h3>{p.title}</h3>
                  {p.body ? <p>{p.body}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      <ClosingBand />
    </>
  );
}

export function AreasPage() {
  const { data } = useSite();
  const href = useHref();
  const v = data.values;
  const own = image(v, 'areas.image');
  return (
    <>
      <PageHead label="Service areas" title={text(v, 'areas.title') || 'Where we work'} intro={text(v, 'areas.intro')} />
      <section className="section section--flush areas-layout" aria-labelledby="area-list-title">
        <figure className="areas-figure">
          {own ? <MediaPicture image={own} sizes="(min-width: 64em) 55vw, 100vw" priority className="areas-image" /> : <BundledPicture id="rooftops" sizes="(min-width: 64em) 55vw, 100vw" priority className="areas-image" />}
          {!own ? <figcaption className="label">Demonstration photograph</figcaption> : null}
        </figure>
        <div className="areas-list">
          <h2 id="area-list-title" className="display section-title">
            Areas
          </h2>
          {data.areas.length ? (
            <table className="area-table">
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Postcodes</th>
                </tr>
              </thead>
              <tbody>
                {data.areas.map((a) => (
                  <tr key={a.name}>
                    <th scope="row">{a.name}</th>
                    <td>{a.postcodePrefixes.length ? a.postcodePrefixes.join(', ') : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="empty">Ask us whether we work in your area.</p>
          )}
          <p className="section-more">
            <a className="link-arrow" href={href('/quote/')}>
              Not listed? Ask anyway
            </a>
          </p>
        </div>
      </section>
      <ClosingBand />
    </>
  );
}

export function ContactPage() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const hours = text(data.values, 'contact.hours');
  return (
    <>
      <PageHead label="Contact" title="Get in touch" intro={text(data.values, 'contact.intro')} />
      <section className="section section--flush contact-grid" aria-label="Ways to reach us">
        <div className="contact-request">
          <p className="label">Recommended</p>
          <h2 className="display contact-card-title">Request an inspection or a quotation</h2>
          <p>A few questions about the building and the roof, and how to reach you. It is not a booking and not a price — you decide once you have the quotation.</p>
          <a className="button button--accent button--large" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request an inspection'}
          </a>
        </div>
        <dl className="spec spec--column contact-details">
          {b.phone ? (
            <div>
              <dt className="label">Phone</dt>
              <dd>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </dd>
            </div>
          ) : null}
          {b.email ? (
            <div>
              <dt className="label">Email</dt>
              <dd>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </dd>
            </div>
          ) : null}
          {b.messagingUrl ? (
            <div>
              <dt className="label">Message</dt>
              <dd>
                <a href={b.messagingUrl} rel="noopener">
                  Send a message
                </a>
              </dd>
            </div>
          ) : null}
          {b.address ? (
            <div>
              <dt className="label">Address</dt>
              <dd>{b.address}</dd>
            </div>
          ) : null}
          {hours ? (
            <div>
              <dt className="label">Hours</dt>
              <dd>{hours}</dd>
            </div>
          ) : null}
        </dl>
      </section>
      <Faq />
    </>
  );
}

export function PrivacyPage() {
  const { data } = useSite();
  return (
    <>
      <PageHead label="Privacy" title="Privacy and your request" />
      <section className="section narrow prose" aria-label="Privacy">
        {data.mode !== 'live' ? <p className="demo-note">This is a demonstration website: requests sent here are not sent to anyone, and nothing leaves your browser.</p> : null}
        {paragraphs(text(data.values, 'privacy.body')).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </section>
    </>
  );
}

export function NotFoundPage() {
  const { data } = useSite();
  const href = useHref();
  return (
    <>
      <PageHead label="404 · Sheet missing" title="Page not found" intro="The page may have moved, or the address may have a typing mistake." />
      <section className="section narrow" aria-label="Where to go next">
        <ul className="plain-list link-list">
          <li>
            <a className="link-arrow" href={href('/')}>
              Home
            </a>
          </li>
          <li>
            <a className="link-arrow" href={href('/services/')}>
              Services
            </a>
          </li>
          {data.projects.length ? (
            <li>
              <a className="link-arrow" href={href('/projects/')}>
                Projects
              </a>
            </li>
          ) : null}
          <li>
            <a className="link-arrow" href={href('/contact/')}>
              Contact
            </a>
          </li>
        </ul>
      </section>
    </>
  );
}

export function LoadingPage() {
  return (
    <section className="section narrow loading" aria-busy="true">
      <p role="status">Loading…</p>
    </section>
  );
}
