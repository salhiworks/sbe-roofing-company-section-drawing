// The frame of every page: the mode banner, the title-block header (the ruled
// cells in the corner of a drawing: brand · sheets · phone · request), the
// page, and a title-block footer.
import type { ReactNode } from 'react';
import { DEMO_NOTICE } from '@profitstudio/service-business-engine/demo';
import { useHref, useSite } from '../site/context';
import { flag, image, sheetNo, text } from '../site/model';
import { MediaPicture } from './Picture';

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`;

export function Wordmark({ name }: { name: string }) {
  return <span className="wordmark">{name}</span>;
}

function Brand() {
  const { data } = useSite();
  const href = useHref();
  const logo = image(data.values, 'brand.logo');
  const descriptor = text(data.values, 'brand.descriptor');
  return (
    <a className="brand" href={href('/')}>
      {logo ? <MediaPicture image={logo} sizes="220px" className="brand-logo" alt={data.business.name} priority /> : <Wordmark name={data.business.name} />}
      {descriptor ? <span className="brand-descriptor">{descriptor}</span> : null}
    </a>
  );
}

interface NavLink {
  path: string;
  label: string;
  current: boolean;
}

function useNavLinks(): NavLink[] {
  const { data, route } = useSite();
  return [
    { path: '/services/', label: 'Services', current: route.kind === 'services' || route.kind === 'service' },
    ...(data.projects.length ? [{ path: '/projects/', label: 'Projects', current: route.kind === 'projects' || route.kind === 'project' }] : []),
    { path: '/about/', label: 'About', current: route.kind === 'about' },
    { path: '/areas/', label: 'Areas', current: route.kind === 'areas' },
    { path: '/contact/', label: 'Contact', current: route.kind === 'contact' },
  ];
}

function NavList({ numbered = false, withQuote = false }: { numbered?: boolean; withQuote?: boolean }) {
  const { data, route } = useSite();
  const href = useHref();
  const links = useNavLinks();
  return (
    <ul>
      {links.map((l, i) => (
        <li key={l.path}>
          <a href={href(l.path)} aria-current={l.current ? 'page' : undefined}>
            {numbered ? (
              <span className="nav-no" aria-hidden="true">
                {sheetNo(i + 1)}
              </span>
            ) : null}
            {l.label}
          </a>
        </li>
      ))}
      {withQuote ? (
        <li>
          <a className="nav-request" href={href('/quote/')} aria-current={route.kind === 'quote' ? 'page' : undefined}>
            {numbered ? (
              <span className="nav-no" aria-hidden="true">
                {sheetNo(links.length + 1)}
              </span>
            ) : null}
            {text(data.values, 'home.primaryCta') || 'Request an inspection'}
          </a>
        </li>
      ) : null}
    </ul>
  );
}

function ModeBanner() {
  const { data } = useSite();
  const href = useHref();
  if (data.preview) {
    return (
      <div className="mode-banner mode-banner--preview" role="note">
        <p>
          {data.preview === 'draft' ? (
            <>
              <strong>Draft preview.</strong> Only you see these changes until you publish them in the dashboard.
            </>
          ) : (
            <>
              <strong>The draft could not be shown</strong> — {data.preview === 'mfa_required' ? 'finish the two-step sign-in in the dashboard first' : 'sign in to the dashboard in this browser first'}. This is the published website.
            </>
          )}{' '}
          <a href={href('/admin/')}>Open the dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'demo') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Demo website.</strong> {DEMO_NOTICE.website.replace(/^This is a demo website\.\s*/, '')}{' '}
          <a href={href('/admin/')}>Open the demo dashboard</a>
        </p>
      </div>
    );
  }
  if (data.mode === 'preview') {
    return (
      <div className="mode-banner" role="note">
        <p>
          <strong>Preview.</strong> Sample content from the starter — nothing you send here is recorded. Connect Supabase to go live.
        </p>
      </div>
    );
  }
  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  const { data, route } = useSite();
  const href = useHref();
  const cta = text(data.values, 'home.primaryCta') || 'Request an inspection';
  const phone = data.business.phone;
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <ModeBanner />
      <header className="titleblock">
        <div className="titleblock-row">
          <div className="tb-cell tb-brand">
            <Brand />
          </div>
          <nav className="tb-cell tb-nav" aria-label="Main">
            <NavList />
          </nav>
          {phone ? (
            <div className="tb-cell tb-phone">
              <span className="label">Call</span>
              <a href={telHref(phone)}>{phone}</a>
            </div>
          ) : null}
          {route.kind !== 'quote' ? (
            <a className="tb-cell tb-request" href={href('/quote/')}>
              <span>{cta}</span>
              <span className="tb-arrow" aria-hidden="true" />
            </a>
          ) : (
            <span className="tb-cell tb-request tb-request--here" aria-hidden="true">
              <span>{cta}</span>
            </span>
          )}
          <details className="tb-cell tb-menu">
            <summary>
              <span className="tb-menu-label">Menu</span>
              <span className="tb-menu-icon" aria-hidden="true" />
            </summary>
            <nav className="tb-menu-panel" aria-label="Main">
              <NavList numbered withQuote />
              {phone ? (
                <p className="tb-menu-phone">
                  <span className="label">Call</span> <a href={telHref(phone)}>{phone}</a>
                </p>
              ) : null}
            </nav>
          </details>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}

function Footer() {
  const { data } = useSite();
  const href = useHref();
  const b = data.business;
  const note = text(data.values, 'footer.note');
  const legal = text(data.values, 'footer.legal');
  const hours = text(data.values, 'contact.hours');
  return (
    <footer className="footer">
      <div className="footer-sheet">
        <div className="footer-cell footer-brand">
          <Wordmark name={b.name} />
          {note ? <p>{note}</p> : null}
          <a className="button button--accent" href={href('/quote/')}>
            {text(data.values, 'home.primaryCta') || 'Request an inspection'}
          </a>
        </div>
        <div className="footer-cell">
          <h2 className="label footer-heading">Contact</h2>
          <ul className="footer-list">
            {b.phone ? (
              <li>
                <a href={telHref(b.phone)}>{b.phone}</a>
              </li>
            ) : null}
            {b.email ? (
              <li>
                <a href={`mailto:${b.email}`}>{b.email}</a>
              </li>
            ) : null}
            {b.address ? <li>{b.address}</li> : null}
            {hours ? <li>{hours}</li> : null}
          </ul>
        </div>
        {data.areas.length ? (
          <div className="footer-cell">
            <h2 className="label footer-heading">Areas</h2>
            <ul className="footer-list footer-list--areas">
              {data.areas.map((a) => (
                <li key={a.name}>{a.name}</li>
              ))}
            </ul>
          </div>
        ) : null}
        <div className="footer-cell">
          <h2 className="label footer-heading">Pages</h2>
          <ul className="footer-list">
            <li>
              <a href={href('/services/')}>Services</a>
            </li>
            {data.projects.length ? (
              <li>
                <a href={href('/projects/')}>Projects</a>
              </li>
            ) : null}
            <li>
              <a href={href('/about/')}>About</a>
            </li>
            <li>
              <a href={href('/areas/')}>Areas</a>
            </li>
            <li>
              <a href={href('/contact/')}>Contact</a>
            </li>
            <li>
              <a href={href('/privacy/')}>Privacy and your request</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer-base">
        <p>© {b.name}</p>
        {legal ? <p>{legal}</p> : null}
        {data.mode !== 'live' ? <p>Demonstration website — fictional business, stock photographs.</p> : null}
        {flag(data.values, 'footer.ownerLink') ? (
          <p>
            <a href={href('/admin/')} rel="nofollow">
              Owner sign-in
            </a>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
