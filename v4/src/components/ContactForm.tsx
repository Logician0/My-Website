import { useEffect, useRef, useState, type FormEvent } from 'react';
import { getBrief } from '@/lib/brief';
import { emailjsConfig, site } from '@/lib/site';

const kinds = ['AI ad', 'Hybrid ad', 'Meta ads', 'Video editing', 'Website or AI agent', 'Not sure yet'];

export function ContactForm() {
  const form = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState(kinds[0]);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const [text, setText] = useState('');

  // Pick up whatever was set in the ad mixer, planner or budget check.
  useEffect(() => {
    const fill = () => { const b = getBrief(); if (b) { setKind(b.kind); setText(b.text); setState('idle'); } };
    fill();
    addEventListener('brief', fill);
    return () => removeEventListener('brief', fill);
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'sending') return;
    const data = new FormData(form.current!);
    setState('sending');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      // Same EmailJS template as the current site, so the project type travels inside the message.
      await emailjs.send(emailjsConfig.service, emailjsConfig.template, {
        from_name: String(data.get('from_name')),
        from_email: String(data.get('from_email')),
        message: `Project type: ${kind}\n\n${data.get('message')}`,
      }, emailjsConfig.publicKey);
      setState('sent');
      form.current?.reset();
      setText('');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent')
    return (
      <div className="form form-done" role="status">
        <h3>Message sent</h3>
        <p>Thanks. We'll reply to the email address you gave.</p>
        <button type="button" className="button" onClick={() => setState('idle')}>Send another</button>
      </div>
    );

  return (
    <form ref={form} className="form" onSubmit={submit}>
      <fieldset>
        <legend>What do you need?</legend>
        <div className="chips">
          {kinds.map((k) => (
            <label key={k}><input type="radio" name="kind" value={k} checked={kind === k} onChange={() => setKind(k)} /><span>{k}</span></label>
          ))}
        </div>
      </fieldset>
      <div className="form-pair">
        <label>Your name<input name="from_name" autoComplete="name" required /></label>
        <label>Your email<input name="from_email" type="email" autoComplete="email" required /></label>
      </div>
      <label>About your business<textarea name="message" rows={6} required value={text} onChange={(e) => setText(e.target.value)} placeholder="What you sell, who buys it, your rough budget and when you need it" /></label>
      <button type="submit" className="button" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
      {state === 'failed' && (
        <p className="form-error" role="alert">That didn't send. Try again, or email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      )}
    </form>
  );
}
