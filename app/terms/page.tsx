import type { Metadata } from 'next';
import { D17Motion } from '@/components/D17Motion';
import { IconSprite } from '@/components/IconSprite';
import '@/app/d17-global.css';
import '@/app/d17-locations.css';
import '@/app/d17-apps-cases.css';
import '@/app/d17-resources.css';
import '@/app/design-system/site-v3.css';
import { OG_IMAGE, OG_IMAGE_PATH } from '@/lib/seo';
import terms from './terms-content.json';
import s from './page.module.css';

const TITLE = 'Platform licence terms | decodedops.co.uk';
const DESCRIPTION =
  'The standard licence terms for Decoded Works, Decoded Proof and Decoded Commerce: the licence, fees, your data, support and service levels, and continuity.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/terms' },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: 'https://decodedops.co.uk/terms',
    images: OG_IMAGE,
  },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: [OG_IMAGE_PATH] },
};

const pad = (n: number) => String(n).padStart(2, '0');

export default function TermsPage() {
  const { definitions, clauses, schedule1, schedule2, schedule3 } = terms;
  return (
    <div className={s.root}>
      <D17Motion />
      <IconSprite />

      <section className="g-off hero" data-od-id="hero">
        <div className="wrap">
          <div className="hero-head">
            <div>
              <span className="eyebrow">Legal</span>
              <h1 data-od-id="hero-h1">Platform licence terms</h1>
            </div>
            <div>
              <p className="t-lede">
                The licence to use Decoded Works, Decoded Proof and Decoded Commerce: what you can use, what it costs, who owns what,
                how your data is protected, and what happens if something goes wrong.
              </p>
              <p className="post-meta">
                <span><b>Last updated: December 2026</b></span>
                <span>Craig Blackman trading as Decoded Ops</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="g-white" data-od-id="terms">
        <div className="wrap post-grid">
          <aside className="post-aside" data-od-id="terms-aside">
            <div>
              <span className="toc-h">On this page</span>
              <ol className="toc">
                <li><a href="#definitions"><b>A</b><span>Definitions</span></a></li>
                {clauses.map((c, i) => (
                  <li key={c.title}><a href={`#c${i + 1}`}><b>{pad(i + 1)}</b><span>{c.title}</span></a></li>
                ))}
                <li><a href="#schedule-1"><b>S1</b><span>Data processing</span></a></li>
                <li><a href="#schedule-2"><b>S2</b><span>Support and service levels</span></a></li>
                <li><a href="#schedule-3"><b>S3</b><span>What the fee includes</span></a></li>
              </ol>
            </div>
            <a className="go" href="/privacy">Privacy policy <svg className="ic ic-16" aria-hidden="true"><use href="#i-arrow-right" /></svg></a>
          </aside>

          <div className="prose prose--legal" data-od-id="terms-body">
            <section data-od-id="definitions">
              <h2 id="definitions">Definitions</h2>
              <p>These terms apply between Craig Blackman trading as Decoded Ops and the Client named in the Order Form.</p>
              <dl className={s.defs}>
                {definitions.map((d) => (
                  <div key={d.term}><dt>{d.term}</dt><dd>{d.text}</dd></div>
                ))}
              </dl>
            </section>

            {clauses.map((c, i) => (
              <section key={c.title} data-od-id={`c${i + 1}`}>
                <h2 id={`c${i + 1}`}>{i + 1}. {c.title}</h2>
                <ol className={s.clause}>
                  {c.items.map((item, k) => (
                    <li key={k} value={k + 1}><span className={s.num}>{i + 1}.{k + 1}</span><span>{item}</span></li>
                  ))}
                </ol>
              </section>
            ))}

            <section data-od-id="schedule-1">
              <h2 id="schedule-1">{schedule1.title}</h2>
              <dl className={s.defs}>
                {schedule1.rows.map((r) => (
                  <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>
                ))}
              </dl>
            </section>

            <section data-od-id="schedule-2">
              <h2 id="schedule-2">{schedule2.title}</h2>
              <dl className={s.defs}>
                <div><dt>{schedule2.help.label}</dt><dd>{schedule2.help.value}</dd></div>
              </dl>
              <p>{schedule2.prioritiesCaption}</p>
              <div className={s.scroll}>
                <table className={s.tbl}>
                  <thead>
                    <tr><th>Priority</th><th>What it means</th><th>Response (commitment)</th><th>Restore or fix target</th></tr>
                  </thead>
                  <tbody>
                    {schedule2.priorities.map((p) => (
                      <tr key={p.priority}><th scope="row">{p.priority}</th><td>{p.meaning}</td><td>{p.response}</td><td>{p.target}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <dl className={s.defs}>
                {schedule2.rows.map((r) => (
                  <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>
                ))}
              </dl>
            </section>

            <section data-od-id="schedule-3">
              <h2 id="schedule-3">{schedule3.title}</h2>
              <dl className={s.defs}>
                <div><dt>{schedule3.thirdPartyLabel}</dt><dd>{schedule3.thirdParty}</dd></div>
              </dl>
              <h3>Included</h3>
              <ul>{schedule3.included.map((x) => <li key={x}>{x}</li>)}</ul>
              <h3>Not included</h3>
              <ul>{schedule3.notIncluded.map((x) => <li key={x}>{x}</li>)}</ul>
            </section>

            <p className={s.foot}>Craig Blackman trading as Decoded Ops, Worthing, West Sussex. Governing law: England and Wales.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
