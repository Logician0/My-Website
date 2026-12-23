import { useEffect, useState, type FormEvent, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { newsletterUrl, site } from '@/lib/site';
import { metaFor } from '@/lib/meta';

const pages = [
  { to: '/services/video-editing', label: 'Work' },
  { to: '/services/ai-ads', label: 'AI ads' },
  { to: '/services/meta-ads', label: 'Meta ads' },
  { to: '/#about', label: 'About' },
];

/** Steps aside while you scroll down and returns when you scroll up. */
export function Header() {
  const [mode, setMode] = useState<'top' | 'away' | 'back'>('top');
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      if (y < 80) setMode('top');
      else if (Math.abs(y - last) > 6) setMode(y > last ? 'away' : 'back');
      last = y;
    };
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`header is-${mode}`}>
      <button type="button" className="menu-open" popoverTarget="menu">Menu</button>
      <nav aria-label="Pages">{pages.map((p) => <Link key={p.to} to={p.to}>{p.label}</Link>)}</nav>
      <Link to="/" className="brand">Logician Creatives</Link>
      <Link to="/#contact" className="header-cta" aria-label="Start a project">Start<span>&nbsp;a project</span></Link>
      <div id="menu" ref={menu} popover="auto" className="menu">
        <button type="button" className="menu-close" popoverTarget="menu" popoverTargetAction="hide">Close</button>
        <nav aria-label="Menu">{pages.map((p) => <Link key={p.to} to={p.to} onClick={() => menu.current?.hidePopover()}>{p.label}</Link>)}<Link to="/#contact" onClick={() => menu.current?.hidePopover()}>Start a project</Link></nav>
      </div>
    </header>
  );
}

/** Scroll and page title on navigation. */
export function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const from = useRef(pathname);
  useEffect(() => { document.title = metaFor(pathname).title; }, [pathname]);
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    // Glide within a page, but land straight on the section when arriving from another one
    if (target) target.scrollIntoView({ behavior: from.current === pathname ? 'auto' : 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
    from.current = pathname;
  }, [pathname, hash, key]);
  return null;
}

function Newsletter() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('email'));
    setState('sending');
    try {
      await fetch(newsletterUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      setState('sent');
    } catch { setState('failed'); }
  };
  if (state === 'sent') return <p className="news-done" role="status">Thanks for subscribing.</p>;
  return (
    <form className="news" onSubmit={submit}>
      <label htmlFor="news-email">Get new work and notes by email</label>
      <div><input id="news-email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
        <button type="submit" className="button" disabled={state === 'sending'}>Subscribe</button></div>
      {state === 'failed' && <p role="alert">That didn't go through. Check your connection and try again.</p>}
    </form>
  );
}

export function Footer() {
  return (
    <footer className="footer on-ink">
      <div className="wrap">
        <Newsletter />
        <nav aria-label="Footer">
          <ul>
            <li><Link to="/services/video-editing">All work</Link></li>
            <li><Link to="/services/ai-ads">AI ads</Link></li>
            <li><Link to="/services/meta-ads">Meta ads</Link></li>
            <li><Link to="/services/web-dev">Websites</Link></li>
            <li><Link to="/services/ai-agents">AI agents</Link></li>
          </ul>
          <ul>
            <li><Link to="/#about">About</Link></li>
            <li><Link to="/careers">Careers</Link></li>
            <li><Link to="/#contact">Contact</Link></li>
          </ul>
          <ul>{site.socials.map((s) => <li key={s.label}><a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul>
        </nav>
        <p className="footer-legal"><span>© {new Date().getFullYear()} {site.brand}</span><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link></p>
      </div>
    </footer>
  );
}
