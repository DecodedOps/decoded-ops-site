import type { ReactNode } from 'react';
import Link from 'next/link';
import { FIGURES, SHOTS, type Block, type Cta, type WorksPage } from '@/data/works-2027';
import './works-site.css';

// Server component, no hooks: the same output renders the live page and the design artboards.
export function WorksView({ page, children }: { page: WorksPage; children?: ReactNode }) {
  return (
    <div className="wk">
      <nav className="wk-crumbs" aria-label="Breadcrumb">
        <div className="wk-wrap">
          <ol>
            {page.crumbs.map((c, i) => (
              <li key={c.href + i}>{i === page.crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href}>{c.name}</Link>}</li>
            ))}
          </ol>
        </div>
      </nav>
      <main id="content">
        {page.blocks.map((b, i) => (
          <BlockView key={i} b={b} first={i === 0} />
        ))}
        {children}
      </main>
    </div>
  );
}

function Btns({ ctas }: { ctas: Cta[] }) {
  if (!ctas.length) return null;
  return (
    <div className="wk-btn-row">
      {ctas.map((c) => (
        <Link key={c.href + c.label} className={`wk-btn wk-btn--${c.kind ?? 'primary'}`} href={c.href}>{c.label}</Link>
      ))}
    </div>
  );
}

function Shot({ k }: { k: string }) {
  const s = SHOTS[k];
  if (!s) return null;
  return (
    <figure className="wk-shot">
      <img src={s.src} alt={s.alt} width={1600} height={1000} loading="lazy" />
      <figcaption>{s.caption}</figcaption>
    </figure>
  );
}

function Head({ eyebrow, h2, intro }: { eyebrow?: string; h2: string; intro?: string }) {
  return (
    <div className="wk-head">
      {eyebrow ? <span className="wk-eyebrow">{eyebrow}</span> : null}
      <h2>{h2}</h2>
      {intro ? <p className="wk-lede">{intro}</p> : null}
    </div>
  );
}

function BlockView({ b, first }: { b: Block; first: boolean }) {
  switch (b.t) {
    case 'hero':
      return (
        <section className={`wk-hero${b.shot ? '' : ' wk-hero--solo'}`}>
          <div className="wk-wrap wk-hero-grid">
            <div>
              <span className="wk-eyebrow">{b.eyebrow}</span>
              {first ? <h1>{b.h1}</h1> : <h2>{b.h1}</h2>}
              <p className="wk-lede">{b.lede}</p>
              {b.points ? <ul className="wk-points">{b.points.map((p) => <li key={p}>{p}</li>)}</ul> : null}
              <Btns ctas={b.ctas} />
            </div>
            {b.shot ? (
              <div>
                <Shot k={b.shot} />
                {b.note ? <p className="wk-note">{b.note}</p> : null}
              </div>
            ) : null}
          </div>
        </section>
      );
    case 'cards':
      return (
        <section className={`wk-sec wk-sec--${b.tone ?? 'white'}`}>
          <div className="wk-wrap">
            <Head eyebrow={b.eyebrow} h2={b.h2} intro={b.intro} />
            <div className={`wk-grid wk-grid--${b.cols ?? 3}`}>
              {b.items.map((it) => {
                const inner = (
                  <>
                    {it.tag ? <span className="wk-tag">{it.tag}</span> : null}
                    <h3>{it.title}</h3>
                    <p>{it.body}</p>
                    {it.href ? <span className="wk-go">Read more</span> : null}
                  </>
                );
                return it.href ? (
                  <Link key={it.title} className="wk-card" href={it.href}>{inner}</Link>
                ) : (
                  <div key={it.title} className="wk-card">{inner}</div>
                );
              })}
            </div>
          </div>
        </section>
      );
    case 'split':
      return (
        <section className={`wk-sec wk-sec--${b.tone ?? 'off'}`}>
          <div className={`wk-wrap wk-split${b.flip ? ' wk-split--flip' : ''}`}>
            <div>
              {b.eyebrow ? <span className="wk-eyebrow">{b.eyebrow}</span> : null}
              <h2>{b.h2}</h2>
              {b.body.map((p) => <p key={p}>{p}</p>)}
              {b.bullets ? <ul className="wk-points">{b.bullets.map((p) => <li key={p}>{p}</li>)}</ul> : null}
            </div>
            <div>{b.shot ? <Shot k={b.shot} /> : null}</div>
          </div>
        </section>
      );
    case 'steps':
      return (
        <section className="wk-sec wk-sec--off">
          <div className="wk-wrap">
            <Head eyebrow={b.eyebrow} h2={b.h2} intro={b.intro} />
            <ol className="wk-steps">
              {b.items.map((it) => (
                <li key={it.title}>
                  <h3>{it.title}</h3>
                  <p>{it.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      );
    case 'stats':
      return (
        <section className="wk-sec wk-sec--white">
          <div className="wk-wrap">
            <Head eyebrow={b.eyebrow} h2={b.h2} intro={b.intro} />
            <div className="wk-stats">
              {b.items.map((it) => (
                <div className="wk-stat" key={it.label}>
                  <b>{it.figure}</b>
                  <span>{it.label}</span>
                  <small>Source: {it.source}</small>
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case 'prices':
      return (
        <section className="wk-sec wk-sec--white" id="editions">
          <div className="wk-wrap">
            <Head eyebrow={b.eyebrow} h2={b.h2} intro={b.intro} />
            <div className="wk-prices">
              {[...FIGURES.editions].reverse().map((e) => (
                <div key={e.name} className={`wk-price${'recommended' in e && e.recommended ? ' wk-price--rec' : ''}`}>
                  {'recommended' in e && e.recommended ? <span className="wk-tag">Recommended</span> : null}
                  <h3>{e.name}</h3>
                  <span className="wk-from">From</span>
                  <div className="wk-amt">{e.from}<small> a month</small></div>
                  <p>{e.who}</p>
                  <p className="wk-fit">{e.fit}</p>
                </div>
              ))}
            </div>
            <p className="wk-price-note">Ex VAT. Hosting, updates and help desk support included. Implementation is scoped at a Clarity Audit.</p>
            <Btns ctas={[{ label: 'See editions and what each covers', href: '/works/pricing', kind: 'outline' }]} />
          </div>
        </section>
      );
    case 'facts':
      return (
        <section className="wk-sec wk-sec--off">
          <div className="wk-wrap">
            <Head eyebrow={b.eyebrow} h2={b.h2} intro={b.intro} />
            <div className="wk-facts">
              {b.rows.map((r) => (
                <div className="wk-fact" key={r.label}>
                  <h3>{r.label}</h3>
                  <div className="wk-fact-cols">
                    <div><b>Decoded Works</b><p>{r.works}</p></div>
                    <div><b>{b.themLabel}</b><p>{r.them}</p></div>
                  </div>
                  {r.source ? <p className="wk-fact-src">Source: {r.source}, read 19 Dec 2026</p> : null}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case 'quote':
      return (
        <section className="wk-sec wk-sec--navy">
          <div className="wk-wrap wk-quote">
            <blockquote>&ldquo;{b.text}&rdquo;</blockquote>
            <cite>{b.by}, Decoded Ops</cite>
          </div>
        </section>
      );
    case 'faq':
      return (
        <section className="wk-sec wk-sec--white">
          <div className="wk-wrap wk-faq">
            <Head h2={b.h2} />
            {b.items.map((q) => (
              <details key={q.q}>
                <summary>{q.q}</summary>
                <p>{q.a}</p>
              </details>
            ))}
          </div>
        </section>
      );
    case 'sources':
      return (
        <section className="wk-sec wk-sec--white">
          <div className="wk-wrap wk-sources">
            <Head h2="Sources" intro="Every statement about the other product comes from these pages." />
            <ul>
              {b.items.map((s) => (
                <li key={s.url}><a href={s.url} rel="noopener noreferrer">{s.label}</a> ({s.url}), read {s.read}</li>
              ))}
            </ul>
          </div>
        </section>
      );
    case 'links':
      return (
        <section className="wk-sec wk-sec--off">
          <div className="wk-wrap">
            <Head h2={b.h2} />
            <div className={`wk-grid wk-grid--${Math.min(b.items.length, 3) === 2 ? 2 : 3}`}>
              {b.items.map((it) => (
                <Link key={it.title} className="wk-card" href={it.href ?? '#'}>
                  <h3>{it.title}</h3>
                  <p>{it.body}</p>
                  <span className="wk-go">Read more</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      );
    case 'cta':
      return (
        <section className="wk-sec wk-sec--navy">
          <div className="wk-wrap wk-cta">
            <h2>{b.h2}</h2>
            <p>{b.body}</p>
            <Btns ctas={b.ctas} />
          </div>
        </section>
      );
  }
}
