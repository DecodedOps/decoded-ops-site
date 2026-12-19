'use client';

import { useState } from 'react';
import { submitContactForm } from '@/app/contact/actions';
import { captureContext } from '@/lib/lead-context';
import { BOOKING_URL } from '@/lib/constants';
import './works-site.css';

const field = { width: '100%', padding: '12px 16px', borderRadius: 6, border: '1px solid var(--do-border-subtle)', background: '#fff', color: 'var(--do-text-primary)', fontSize: '1rem', fontFamily: 'inherit' } as const;
const label = { display: 'block', fontWeight: 600, margin: '16px 0 6px' } as const;

export function WalkthroughForm() {
  const [state, setState] = useState<{ status: 'idle' | 'loading' | 'success' | 'error'; message?: string }>({ status: 'idle' });
  const [d, setD] = useState({ name: '', email: '', company: '', message: '' });
  const on = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD((p) => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <section className="wk-sec wk-sec--white">
      <div className="wk-wrap wk-form-wrap">
        <span className="wk-eyebrow">Book a walkthrough</span>
        <h2>Pick a time, or send a note.</h2>
        <div className="wk-btn-row">
          <a className="wk-btn wk-btn--primary" href={BOOKING_URL} target="_blank" rel="noopener noreferrer">Pick a time now</a>
        </div>
        <p className="wk-lede">Or tell me a little about your business and I will come back to you.</p>
        {state.status === 'success' ? <p role="status" style={{ marginTop: 20, fontWeight: 700 }}>{state.message} Thank you. I will be in touch.</p> : null}
        {state.status === 'error' ? <p role="alert" style={{ marginTop: 20, color: 'var(--do-danger-text, #b00020)', fontWeight: 700 }}>{state.message}</p> : null}
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setState({ status: 'loading' });
            const r = await submitContactForm({ ...d, message: `[Works walkthrough] ${d.message}`, ...captureContext() });
            if (r.success) {
              const w = window as { gtag?: (...a: unknown[]) => void };
              w.gtag?.('event', 'walkthrough_request', { method: 'works_walkthrough_form', product: 'works' });
              setState({ status: 'success', message: r.message });
              setD({ name: '', email: '', company: '', message: '' });
            } else setState({ status: 'error', message: r.error });
          }}
        >
          <label style={label} htmlFor="wk-name">Your name</label>
          <input id="wk-name" name="name" style={field} value={d.name} onChange={on} required minLength={2} autoComplete="name" />
          <label style={label} htmlFor="wk-email">Work email</label>
          <input id="wk-email" name="email" type="email" style={field} value={d.email} onChange={on} required autoComplete="email" />
          <label style={label} htmlFor="wk-company">Company</label>
          <input id="wk-company" name="company" style={field} value={d.company} onChange={on} required minLength={2} autoComplete="organization" />
          <label style={label} htmlFor="wk-message">What do you run now, and what costs you the most time?</label>
          <textarea id="wk-message" name="message" rows={5} style={field} value={d.message} onChange={on} required minLength={10} />
          <div className="wk-btn-row">
            <button className="wk-btn wk-btn--primary" type="submit" disabled={state.status === 'loading'}>{state.status === 'loading' ? 'Sending' : 'Send and book my walkthrough'}</button>
          </div>
        </form>
      </div>
    </section>
  );
}
