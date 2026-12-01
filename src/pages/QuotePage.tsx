import { useMounted, useSite } from '../site/context';
import { Faq, PageHead } from '../components/Blocks';
import { telHref } from '../components/Layout';
import { QuoteForm, QuoteSkeleton } from '../quote/QuoteForm';

export function QuotePage() {
  const { data, env } = useSite();
  const mounted = useMounted();
  const b = data.business;
  return (
    <>
      <PageHead label="Request" title="Ask for an inspection or a quotation" intro="A few questions about the building and the roof, then how to reach you — about three minutes." />
      <div className="quote-main">
        {mounted && env.engine ? (
          <QuoteForm engine={env.engine} turnstileSiteKey={env.turnstileSiteKey ?? null} />
        ) : (
          <div className="request-sheet">
            <div className="quote-card" aria-busy="true">
              <QuoteSkeleton className="js-only" />
              <p className="js-only visually-hidden" role="status">
                Loading the form…
              </p>
              <div className="nojs-only">
                <p>The request form needs JavaScript, which is switched off in this browser.</p>
                {b.phone || b.email ? (
                  <p>
                    You can ask for an inspection or a quotation by {b.phone ? <a href={telHref(b.phone)}>phone ({b.phone})</a> : null}
                    {b.phone && b.email ? ' or ' : null}
                    {b.email ? <a href={`mailto:${b.email}`}>email ({b.email})</a> : null}.
                  </p>
                ) : null}
              </div>
            </div>
            <div className="request-summary request-summary--placeholder js-only" aria-hidden="true">
              <p className="label">Request sheet</p>
            </div>
          </div>
        )}
      </div>
      <section className="section quote-notes" aria-label="About requesting an inspection">
        <div className="quote-note">
          <h2 className="label">A request, not a booking</h2>
          <p>Sending this form asks for an inspection or a quotation. Nothing is booked, and you are not agreeing to any work or price.</p>
        </div>
        <div className="quote-note">
          <h2 className="label">What happens next</h2>
          <ol className="next-steps">
            <li>We reply to arrange an inspection, or ask for a few photos first.</li>
            <li>You receive a written quotation: what we found, the work and the price.</li>
            <li>You decide. Work is planned only if you accept the quotation.</li>
          </ol>
        </div>
        {b.phone || b.email ? (
          <div className="quote-note">
            <h2 className="label">Rather talk?</h2>
            <ul className="plain-list contact-alt">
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
            </ul>
          </div>
        ) : null}
      </section>
      <Faq headingId="quote-faq-title" />
    </>
  );
}
