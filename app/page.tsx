import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { BreadcrumbSchema } from '@/components/BreadcrumbSchema';
import { SheetIndexRail } from '@/components/SheetIndexRail';
import { D17Motion } from '@/components/D17Motion';
import { IconSprite } from '@/components/IconSprite';
import d17 from './d17-art.module.css';
import '@/app/d17-global.css';
import '@/app/design-system/site-v3.css';
import './homepage.css';

export const metadata: Metadata = {
  title: 'Operations Consultant for Print & Embroidery | Decoded Ops',
  description: "I'm an operations consultant for UK print, embroidery and workwear businesses. Book a Clarity Audit and get a written plan within five days.",
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Operations Consultant for Print & Embroidery | Decoded Ops',
    description: "I'm an operations consultant for UK print, embroidery and workwear businesses. Book a Clarity Audit and get a written plan within five days.",
    url: 'https://decodedops.co.uk',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Operations Consultant for Print & Embroidery | Decoded Ops',
    description: "I'm an operations consultant for UK print, embroidery and workwear businesses. Book a Clarity Audit and get a written plan within five days.",
  },
};

const homepageSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebPage',
      '@id': 'https://decodedops.co.uk/#webpage',
      url: 'https://decodedops.co.uk',
      name: 'Decoded Ops | operations and technology consultancy for decorated goods',
      description: 'Independent operations and technology consultancy for UK print shops, embroiderers, workwear and promo merch suppliers. A Clarity Audit gets you a full day on site and a written plan.',
      isPartOf: { '@id': 'https://decodedops.co.uk/#organisation' },
    },
    {
      '@type': 'ItemList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, item: { '@type': 'Service', name: 'Clarity Audit', url: 'https://decodedops.co.uk/clarity' } },
        { '@type': 'ListItem', position: 2, item: { '@type': 'Service', name: 'Deliver', url: 'https://decodedops.co.uk/deliver' } },
        { '@type': 'ListItem', position: 3, item: { '@type': 'Service', name: 'Transform', url: 'https://decodedops.co.uk/transform' } },
        { '@type': 'ListItem', position: 4, item: { '@type': 'Service', name: 'Retained', url: 'https://decodedops.co.uk/retained' } },
      ],
    },
  ],
};

const costLedger = [
  { pattern: 'Manual re-keying', desc: 'Every order, every invoice, every stock movement typed twice because the systems were never connected. The hours add up quietly, week after week.' },
  { pattern: 'Invoicing and reconciliation', desc: 'Chasing purchase orders across spreadsheets, matching deliveries to invoices by hand, catching the differences before they become disputes.' },
  { pattern: 'Disconnected inventory', desc: 'Stock the warehouse has but the system doesn’t, or the other way round. The gap means stockouts, over-orders, and cash tied up in the wrong place.' },
  { pattern: 'Picking and despatch errors', desc: 'Wrong sizes, wrong quantities, wrong addresses. The cost isn’t just the return. It’s the relationship damage and the time spent putting it right.' },
];

const notes = [
  { no: '01 · Translation', icon: 'i-message-quote', h: 'I say it back to you clearly.',
    p: 'I take what you’re trying to convey (often half-formed, vague, hard to articulate) and reflect it back as a solution or a clear path forward. Business owners feel understood in a way they often haven’t been before.' },
  { no: '02 · Problem solving', icon: 'i-link', h: 'When you tell me the system can’t do that.',
    p: 'That’s usually where the conversation starts rather than where it stops. I find a different way, connecting things that were never designed to connect, or reframing the problem so the tool you already own handles it differently.' },
  { no: '03 · Facilitation', icon: 'i-users', h: 'People adopt what they helped build.',
    p: 'In a mixed group of directors, warehouse staff and office teams, I ask the question that makes everyone stop. They adopt the result because they built it. That’s how change actually sticks.' },
];

export default function HomePage() {
  return (
    <>
      <JsonLd data={homepageSchema} />
      <BreadcrumbSchema items={[
        { name: 'Home', url: 'https://decodedops.co.uk/' },
      ]} />

      <IconSprite />

      <a className="skip" href="#content">Skip to content</a>

      <SheetIndexRail />

      <main id="content">

        {/* ══════════ 01 · THE STAGE ══════════ */}
        <section className="g-navy stage" id="s1" data-od-id="hero">
          <div className="do-dot-grid" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
          <div className="wrap">
            <div className="stage-grid">
              <div className="stage-copy">
                <h1><span className="h1-kw">Decoded Ops &middot; operations consultant</span> I find what&rsquo;s quietly costing you money.</h1>
                <p>I&rsquo;m an operations consultant. I help owners of print, embroidery, workwear and promotional merchandise businesses
                  fix the systems that are holding them back. Start with a Clarity Audit: a day inside your
                  business, six areas followed from start to finish, and within five working days a written
                  plan that tells you what&rsquo;s broken, what it&rsquo;s costing you, which software actually
                  fits how you work, and what to fix first. That&rsquo;s the penny drop: you finally see
                  what&rsquo;s happening, why, and what to do about it.</p>
                <p>The plan is yours to act on, with me or without me. I&rsquo;ve spent 25 years inside
                  print, embroidery, workwear and promotional merchandise businesses, so I can usually
                  second-guess your problems before you&rsquo;ve finished describing them. Plain English.
                  No jargon. No commission.</p>
                <div className="btn-row">
                  <Link className="btn btn--primary" href="/clarity">See how a Clarity Audit works</Link>
                  <Link className="btn btn--outline" href="/contact">Book a free discovery call</Link>
                </div>
              </div>

              {/* DO-ART-916 r01 · photo-led + document mock-ups (D17). Workshop photo
                   with two fanned documents and the question below. */}
              <figure className={`${d17.d17} ${d17.a916}`} data-od-id="hero-question" data-motion
                      data-no="DO-ART-916" data-rev="01" data-tx="photo">
                <div className={d17.d17Ph}><img src="/images/d17/hero-workshop.webp"
                  srcSet="/images/d17/hero-workshop-800.webp 800w, /images/d17/hero-workshop-1200.webp 1200w, /images/d17/hero-workshop.webp 1600w"
                  sizes="(max-width: 1200px) 100vw, 1100px"
                  alt="" width={1100} height={1224} /></div>
                <div className={d17.d17Scan} aria-hidden="true" />
                <div className={`${d17.top} ${d17.d17Mono}`} aria-hidden="true"><span>Clarity Audit</span><span>One day on site</span></div>
                <div className={`${d17.stage}`} aria-hidden="true">
                  <div className={`${d17.d17Doc} ${d17.docA} ${d17.mDrop}`} style={{ animationDelay: '.35s' }}>
                    <span className={d17.tab}>01</span>
                    <span className={d17.ref}>CA-01 &middot; Written report</span>
                    <h4>What it&apos;s costing you</h4>
                    <p className={d17.sub}>six areas &middot; followed, not described</p>
                    <ol>
                      <li><b>01</b>IT infrastructure<i /></li>
                      <li><b>02</b>Software &amp; systems<i /></li>
                      <li><b>03</b>eCommerce<i /></li>
                      <li><b>04</b>Processes &amp; ops<i /></li>
                      <li><b>05</b>Growth<i /></li>
                      <li><b>06</b>AI readiness<i /></li>
                    </ol>
                  </div>
                  <div className={`${d17.d17Doc} ${d17.docB} ${d17.mDrop}`} style={{ animationDelay: '.1s' }}>
                    <span className={d17.tab}>02</span>
                    <span className={d17.ref}>RM-01 &middot; Roadmap</span>
                    <h4>What to fix, in what order</h4>
                    <p className={d17.sub}>within five working days</p>
                    <div className={d17.phase}>Now</div><div className={d17.lines}><i style={{ width: '92%' }} /><i style={{ width: '70%' }} /></div>
                    <div className={d17.phase}>Next</div><div className={d17.lines}><i style={{ width: '84%' }} /><i style={{ width: '58%' }} /></div>
                    <div className={d17.phase}>Later</div><div className={d17.lines}><i style={{ width: '66%' }} /></div>
                  </div>
                </div>
                <div className={d17.askBody}>
                  <div className={d17.bar} aria-hidden="true" />
                  <blockquote>If I spent a day in your business looking at your systems, your processes,
                    and your technology, how confident are you that I wouldn&apos;t find anything costing you
                    money you don&apos;t know about?</blockquote>
                  <cite>Craig Blackman &middot; Decoded Ops</cite>
                  <span className={d17.d17Mark}>decodedops.co.uk &middot; DO-ART-916 &middot; Rev 01</span>
                </div>
              </figure>
            </div>
          </div>
        </section>

        {/* Works band (Refs DecodedOps/delivery#872) */}
        <section className="g-off" data-od-id="works-band">
          <div className="wrap" style={{ padding: '48px 0', display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ maxWidth: 680 }}>
              <span className="eyebrow">Decoded Works</span>
              <h2>The ERP for decorated goods and product businesses.</h2>
              <p className="t-body">Orders, artwork, production, stock, purchasing, your web shop and your accounts on one system, set up around how you work.</p>
            </div>
            <div className="btn-row">
              <Link className="btn btn--primary" href="/works/walkthrough">Book a walkthrough</Link>
              <Link className="btn btn--outline" href="/works">See Works</Link>
            </div>
          </div>
        </section>

        {/* ══════════ 02 · THE LEDGER ══════════ */}
        <section className="g-navy ledger-sec" id="s2" data-od-id="cost">
          <div className="do-dot-grid" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
          <div className="wrap">
            <div className="ledger-head">
              <div>
                <span className="eyebrow">The cost of standing still</span>
                <h2>What disconnected systems actually cost you.</h2>
              </div>
              <p className="lede">These are the patterns I see in businesses like yours. They come from my own experience,
                not a survey, and none of them is worst case. Just the quiet cost of
                systems that don&rsquo;t talk to each other.</p>
            </div>

            <ol className="ledger" data-od-id="cost-ledger">
              {costLedger.map(item => (
                <li key={item.pattern}>
                  <p className="fig">{item.pattern}</p>
                  <p className="desc">{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ══════════ 03 · HOW I HELP ══════════ */}
        <section className="g-off" id="s3" data-od-id="how-i-help">
          <div className="wrap">
            <span className="eyebrow">How I help</span>
            <h2>A day on site, a written plan, then as much or as little as you need.</h2>
            <p className="lede">Four services. Each one stands on its own, and each is a natural next step
              from the one before it. Almost everyone starts with a Clarity Audit, because until somebody
              has followed your processes from start to finish, everything after that is guesswork.</p>

            {/* DO-ART-1008 Rev 02: same drawing, strokes on tokens, all four stations linked */}
            <div dangerouslySetInnerHTML={{ __html: `<figure class="d17 a1008" data-od-id="services-route" data-motion data-no="DO-ART-1008" data-rev="02" data-tx="poster"
              aria-label="Journey plate DO-ART-1008, four services on one route. 01 Clarity Audit, start here: a full day on site, six areas followed from start to finish, then a written assessment and roadmap inside five working days. 02 Deliver: independent vendor brief, procurement and project oversight. 03 Transform: ERP, eCommerce and process redesign run together as one programme, scoped only once an audit has shown what it needs to cover. 04 Retained, the amber terminus, fractional CTO: monthly strategic and operational leadership, roadmap ownership, vendor management, a direct line to me.">
        <div class="gridl" aria-hidden="true"></div>
        <p class="eb d17-mono">The route</p>
        <p class="stand">Four services, each a natural next step from the one before.</p>
        <svg class="route" viewBox="0 0 1600 864" aria-hidden="true">
          <defs><filter id="rt-glow2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter></defs>
          <path class="rt-glow m-draw" d="M70 620 H 590 L 750 460 H 1180 L 1320 320 H 1430" pathLength="1" fill="none" stroke-width="30" stroke-linejoin="round" stroke-linecap="round" filter="url(#rt-glow2)"/>
          <path class="rt-base m-draw" d="M70 620 H 590 L 750 460 H 1180 L 1320 320 H 1430" pathLength="1" fill="none" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/>
          <path class="rt-line m-draw" d="M70 620 H 590 L 750 460 H 1180 L 1320 320 H 1430" pathLength="1" fill="none" stroke-width="14" stroke-linejoin="round" stroke-linecap="round"/>
          <rect class="rt-stub" x="58" y="596" width="12" height="48" rx="3"/>
          <g class="rt-stop" stroke-width="6">
            <circle cx="190" cy="620" r="17" class="m-pop" style="animation-delay:.35s;transform-origin:190px 620px"/>
            <circle cx="470" cy="620" r="17" class="m-pop" style="animation-delay:.75s;transform-origin:470px 620px"/>
            <circle cx="1080" cy="460" r="17" class="m-pop" style="animation-delay:1.45s;transform-origin:1080px 460px"/>
          </g>
          <g class="m-pop" style="animation-delay:2.15s;transform-origin:1430px 320px">
            <circle class="rt-halo" cx="1430" cy="320" r="46"/>
            <circle class="rt-end" cx="1430" cy="320" r="30" stroke-width="10"/>
            <circle class="rt-core" cx="1430" cy="320" r="11"/></g>
        </svg>
        <div class="fan" aria-hidden="true">
          <div class="docmini m-drop" style="left:calc(352 * var(--u)); top:calc(356 * var(--u)); width:calc(236 * var(--u)); transform:rotate(-3deg); animation-delay:.9s">
            <span class="tag">What the audit gives you</span>
            <div class="row"><b>CA-01</b><span>Written report</span></div>
            <div class="row"><b>RM-01</b><span>Roadmap</span></div>
          </div>
          <div class="photopin m-drop" style="left:calc(966 * var(--u)); top:calc(196 * var(--u)); width:calc(228 * var(--u)); height:calc(196 * var(--u)); transform:rotate(2.6deg); animation-delay:1.8s">
            <img src="/images/d17/home/hero-workshop-32a6d0.webp" alt="" width="400" height="300"><i class="tint"></i>
            <span>on site, day one</span></div>
        </div>
        <div class="stations">
          <div class="st st--lead m-fade" style="left:calc(168 * var(--u)); top:calc(658 * var(--u)); width:calc(280 * var(--u)); animation-delay:.4s">
            <span class="n">01 &middot; Start here</span><h3>Clarity Audit</h3>
            <p>On-site audit and written plan, six areas followed start to finish</p>
            <a href="/clarity">Start here <svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg></a></div>
          <div class="st m-fade" style="left:calc(448 * var(--u)); top:calc(658 * var(--u)); width:calc(270 * var(--u)); animation-delay:.8s">
            <span class="n">02</span><h3>Deliver</h3>
            <p>Independent vendor brief, procurement and project oversight</p>
            <a href="/deliver">Deliver <svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg></a></div>
          <div class="st m-fade" style="left:calc(1058 * var(--u)); top:calc(498 * var(--u)); width:calc(300 * var(--u)); animation-delay:1.35s">
            <span class="n">03</span><h3>Transform</h3>
            <p>ERP, eCommerce and process redesign, run as one programme</p>
            <a href="/transform">Transform <svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg></a></div>
          <div class="st st--end m-fade" style="left:calc(1300 * var(--u)); top:calc(382 * var(--u)); width:calc(280 * var(--u)); animation-delay:2.15s">
            <span class="n">04 &middot; Fractional CTO</span><h3>Retained</h3>
            <p>Monthly leadership, roadmap ownership, a direct line to me</p>
            <a href="/retained">Retained <svg class="ic" aria-hidden="true"><use href="#i-arrow-right"/></svg></a></div>
        </div>
        <span class="d17-mark d17-mark--abs">decodedops.co.uk &middot; DO-ART-1008 &middot; Rev 02</span>
      </figure>` }} />
          </div>
        </section>

        {/* ══════════ 04 · THE SEAL ══════════ */}
        <section className="g-white" id="s4" data-od-id="guarantee">
          <div className="wrap">
            <div className="seal" data-od-id="guarantee-seal">
              <p className="seal-x">3&times;</p>
              <div>
                <span className="seal-tag">Decoded Ops &middot; Clarity Audit &middot; the guarantee</span>
                <h2>Three times the fee, or you don&rsquo;t pay it.</h2>
                <p>If the report doesn&rsquo;t identify at least three times the fee in recoverable cost or
                  lost revenue, it&rsquo;s refunded in full. No conditions. No questions.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ══════════ 05 · THE FIRST HOUR ══════════ */}
        <section className="g-tint" id="s5" data-od-id="approach">
          <div className="wrap">
            <span className="eyebrow">What you notice on the day</span>
            <h2>Three things you notice on the day I&rsquo;m on site.</h2>

            <div className="notes" data-od-id="notes">
              {notes.map(n => (
                <article className="note" key={n.no} data-od-id={`note-${n.no.slice(3).toLowerCase()}`}>
                  <div className="note-top">
                    <span className="ic-tile"><svg className="ic ic-24" aria-hidden="true"><use href={`#${n.icon}`} /></svg></span>
                    <span className="no">{n.no}</span>
                  </div>
                  <h3>{n.h}</h3>
                  <p>{n.p}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ══════════ 06 · WHAT IT TURNS UP ══════════ */}
        <section className="g-navy set" id="s6" data-od-id="turns-up">
          <div className="do-dot-grid" aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
          <div className="wrap">
            <article className="sheet" data-od-id="sheet-measure">
              <div className="masthead">
                <div>
                  <span className="eyebrow">Measure</span>
                  <h2>Nobody retypes a supplier spreadsheet.</h2>
                </div>
                <p className="lede">Hanicks. One import pipeline, run to a schedule,
                  doing a job that used to be done by hand every time a supplier changed a range. Not
                  projected and not modelled. This is what actually happened.</p>
              </div>

              {/* DO-ART-917 r01 &middot; product-screen mock-up carrying the live Hanicks
                   figures (SQL, 23 Sep 2026). Nav glyphs from the sprite. */}
              <figure className={`${d17.d17} ${d17.a917}`} data-od-id="plate-measure" data-motion
                      data-no="DO-ART-917" data-rev="01" data-tx="photo"
                      aria-label="Product screen DO-ART-917. Decoded Works catalogue overview at Hanicks, live in September 2026: 317,812 products brought in from supplier feeds, 154,518 matched to a supplier automatically, 40 active suppliers feeding in, and 77 per cent of stock records carrying a bin location.">
                <div className={d17.d17Ph}><img src="/images/d17/thread-spools.webp"
                  srcSet="/images/d17/thread-spools-800.webp 800w, /images/d17/thread-spools-1200.webp 1200w, /images/d17/thread-spools.webp 1600w"
                  sizes="(max-width: 1200px) 100vw, 1300px"
                  alt="" width={1300} height={867} /></div>
                <div className={d17.d17Scan} aria-hidden="true" />
                <figcaption className={d17.cap}>
                  <div className={`${d17.k} ${d17.d17Mono}`}>Works <span>&middot; at Hanicks</span></div>
                  <div className={d17.bar} aria-hidden="true" />
                  <h3>Forty suppliers. One catalogue.</h3>
                  <p>Every supplier feed brought into one place, and matched to its supplier before anyone has to touch it.</p>
                  <div className={`${d17.live} ${d17.d17Mono}`}>Live system, September 2026</div>
                  <span className={d17.d17Mark}>decodedops.co.uk &middot; DO-ART-917 &middot; Rev 01</span>
                </figcaption>
                <div className={d17.win} aria-hidden="true">
                  <div className={d17.winBar}><span className={d17.dots}><i /><i /><i /></span>
                    <span className={d17.crumb}><span>Catalogue &rsaquo;</span> Overview</span><span className={d17.pill}>HANICKS</span></div>
                  <div className={d17.winBody}>
                    <nav className={d17.winNav}><span className={d17.on}><svg className="ic" aria-hidden="true"><use href="#i-layers" /></svg>Catalogue</span><span><svg className="ic" aria-hidden="true"><use href="#i-package-check" /></svg>Fulfil</span>
                      <span><svg className="ic" aria-hidden="true"><use href="#i-send" /></svg>Publish</span><span><svg className="ic" aria-hidden="true"><use href="#i-chart" /></svg>Insight</span><span><svg className="ic" aria-hidden="true"><use href="#i-settings" /></svg>Setup</span></nav>
                    <div className={d17.winMain}>
                      <h5>Catalogue overview</h5>
                      <p className={d17.s}>Every supplier feed, brought into one catalogue</p>
                      <div className={d17.kpis}>
                        <div className={`${d17.kpi} ${d17.mRise}`} style={{ animationDelay: '.1s' }}><div className={d17.l}>Products brought in</div>
                          <p className={d17.n}>317,812</p><p className={d17.d}>from supplier feeds</p></div>
                        <div className={`${d17.kpi} ${d17.kpiHit} ${d17.mRise}`} style={{ animationDelay: '.3s' }}><div className={d17.l}>Matched automatically</div>
                          <p className={d17.n}>154,518</p><p className={d17.d}>to a supplier, before anyone had to touch them</p></div>
                        <div className={`${d17.kpi} ${d17.mRise}`} style={{ animationDelay: '.5s' }}><div className={d17.l}>Active suppliers</div>
                          <p className={d17.n}>40</p><p className={d17.d}>feeding in</p></div>
                      </div>
                      <div className={`${d17.meter} ${d17.mRise}`} style={{ animationDelay: '.7s' }}><div className={d17.row}><b>Supplier matching</b><span>154,518 of 317,812</span></div>
                        <div className={d17.track}><div className={`${d17.fill} ${d17.mFill}`} style={{ width: '48.6%', animationDelay: '1s' }} /></div></div>
                      <div className={`${d17.meter} ${d17.mRise}`} style={{ animationDelay: '.85s' }}><div className={d17.row}><b>Stock records with a bin location</b><span>77%</span></div>
                        <div className={d17.track}><div className={`${d17.fill} ${d17.mFill}`} style={{ width: '77%', animationDelay: '1.25s' }} /></div></div>
                      <div className={d17.feeds}>
                        <div className={d17.hd}><b>Supplier feeds</b><span>40 active</span></div>
                        <div className={`${d17.r} ${d17.mFade}`} style={{ animationDelay: '1.6s' }}><b>Supplier A</b><span>Product and stock</span><span className={d17.ok}>IMPORTED</span></div>
                        <div className={`${d17.r} ${d17.mFade}`} style={{ animationDelay: '1.75s' }}><b>Supplier B</b><span>Product and stock</span><span className={d17.ok}>IMPORTED</span></div>
                        <div className={`${d17.r} ${d17.mFade}`} style={{ animationDelay: '1.9s' }}><b>Supplier C</b><span>Stock</span><span className={d17.ok}>IMPORTED</span></div>
                        <div className={`${d17.more} ${d17.mFade}`} style={{ animationDelay: '2.05s' }}>+ 37 more active suppliers</div>
                      </div>
                    </div>
                  </div>
                </div>
              </figure>

              <p className="sheet-foot">Same approach at <Link href="/case-studies/case-study-02">Case study 02</Link>, real production numbers: 17 supplier
                feeds automated, and a projected saving of 20 to 40 hours a week.</p>
            </article>
          </div>
        </section>

        {/* ══════════ 07 · WHERE THE SOFTWARE CAME FROM ══════════ */}
        <section className="g-white origin" id="s7" data-od-id="origin">
          <div className="wrap">
            <div className="origin-lead" data-od-id="origin-lead">
              <span className="eyebrow">Where the software came from</span>
              <h2>I build software where nothing on the market does the job.</h2>
              <p>I kept meeting the same gap in businesses I was already fixing as an operations consultant. The platform was
                usually right. It just would not do one particular job, and nothing on the market closed
                that gap at a price a business this size could justify. So I built the thing that
                did.</p>
              <p>The same rule applies to your business. If something off the shelf does the job, that is
                what I will recommend. If nothing does, I will build what you need.</p>
              <p>Because it was built by someone who does the process work, the Process Register and the
                SOPs are built in rather than bolted on. That is the Decoded Method running inside the
                software instead of sitting in a folder nobody opens.</p>
            </div>

            <div className="origin-case" data-od-id="origin-case">
              <div>
                <h3>What that looks like at full stretch</h3>
                <span className="disclose">Disclosure</span>
                <p>Eternal Fitness is my wife&rsquo;s business, so it isn&rsquo;t an arm&rsquo;s length client reference
                  and I won&rsquo;t pretend otherwise. It&rsquo;s here because it is the clearest example of how far
                  this goes, and because there was nowhere to hide if it didn&rsquo;t work.</p>
              </div>
              <ul className="outcomes" data-od-id="origin-outcomes">
                <li><svg className="ic ic-16" aria-hidden="true"><use href="#i-check" /></svg>Multiple systems consolidated into one operations hub.</li>
                <li><svg className="ic ic-16" aria-hidden="true"><use href="#i-check" /></svg>Every procedure and process documented.</li>
                <li><svg className="ic ic-16" aria-hidden="true"><use href="#i-check" /></svg>The mundane but important work automated.</li>
                <li><svg className="ic ic-16" aria-hidden="true"><use href="#i-check" /></svg>A business that can scale online and offline without adding admin to do it.</li>
              </ul>
            </div>

            <div className="origin-exhibit" data-od-id="origin-exhibit">
              {/* DO-ART-918 r01 · photo-led evidence with a drawn ledger (D17). The
                   client is a teamwear business and is never named; figures are the
                   live system, SQL 23 Sep 2026. */}
              <figure className={`${d17.d17} ${d17.a918}`} data-od-id="plate-evidence" data-motion
                      data-no="DO-ART-918" data-rev="01" data-tx="photo"
                      aria-label="Evidence piece DO-ART-918. A teamwear business on Works, live in September 2026: 17 supplier feeds, 27,778 supplier products, 236,056 variants, 952 products live on their website, and 100 per cent of stock with a bin location.">
                <div className={d17.d17Ph}><img src="/images/d17/cat-workwear.webp" alt="" width={900} height={596} /></div>
                <div className={d17.d17Scan} aria-hidden="true" />
                <figcaption className={d17.copy}>
                  <div className={`${d17.k} ${d17.d17Mono}`}>A teamwear business <span>&middot; live system, Sept 2026</span></div>
                  <h3>Seventeen feeds in. Every item binned.</h3>
                  <ol className={d17.ledger}>
                    <li className={`${d17.mFade}`} style={{ animationDelay: '.2s' }}><span className={d17.n}>17</span><span className={d17.t}>supplier feeds, automated</span></li>
                    <li className={`${d17.mFade}`} style={{ animationDelay: '.55s' }}><span className={d17.n}>27,778</span><span className={d17.t}>supplier products in one catalogue</span></li>
                    <li className={`${d17.mFade}`} style={{ animationDelay: '.9s' }}><span className={d17.n}>236,056</span><span className={d17.t}>variants, split by colour and size</span></li>
                    <li className={`${d17.mFade}`} style={{ animationDelay: '1.25s' }}><span className={d17.n}>952</span><span className={d17.t}>products live on their website</span></li>
                    <li className={`${d17.end} ${d17.mFade}`} style={{ animationDelay: '1.6s' }}><span className={d17.n}>100%</span><span className={d17.t}>of stock with a bin location</span></li>
                  </ol>
                  <span className={d17.d17Mark}>decodedops.co.uk &middot; DO-ART-918 &middot; Rev 01</span>
                </figcaption>
                <div className={`${d17.print} ${d17.mDrop}`} style={{ animationDelay: '1.9s' }} aria-hidden="true">
                  <span className={d17.ref}>BIN &middot; PICK FACE</span><b>A-04-2</b><div className={d17.bc} /><div className={d17.s}>Polo &middot; navy &middot; M</div>
                </div>
              </figure>
            </div>

            <div className="origin-links" data-od-id="origin-links">
              <Link className="go" href="/apps">See what&rsquo;s already running <svg className="ic ic-16" aria-hidden="true"><use href="#i-arrow-right" /></svg></Link>
              <Link className="go" href="/how-i-build">How I decide what to build <svg className="ic ic-16" aria-hidden="true"><use href="#i-arrow-right" /></svg></Link>
            </div>
          </div>
        </section>

        {/* ══════════ 08 · THE CLOSER ══════════ */}
        <section className="g-off closer" id="s8" data-od-id="cta">
          <div className="wrap closer-grid">
            <div>
              <span className="eyebrow">Start here</span>
              <h2>Ready to find out what&rsquo;s really going on?</h2>
            </div>
            <div>
              <p className="lede">The discovery call is free, takes 60 minutes, and comes with no obligation.
                Just an honest conversation about your operation.</p>
              <div className="btn-row">
                <Link className="btn btn--primary" href="/contact">Book a free discovery call</Link>
                <Link className="btn btn--outline" href="/pricing">See engagement options and pricing</Link>
              </div>
            </div>
          </div>
        </section>

      </main>
      <D17Motion />
    </>
  );
}
