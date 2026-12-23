import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { opening } from '@/lib/room';
import { site } from '@/lib/site';
import { ourFilms } from './Films';

const LEAST = 1500, MOST = 7000; // Milliseconds since the visitor asked for the page
let seen = false;

/** Loading screen for the home page. A bead hops along five cards, and each card fills with its film as that film arrives.
 *  When all five can play, or after seven seconds, the cards drop and the real films rise in their place. */
export function Opening() {
  const home = useLocation().pathname === '/';
  const [step, setStep] = useState<'load' | 'leave' | 'gone'>(home && !seen ? 'load' : 'gone');
  const box = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    seen = true;
    const skip = step === 'gone' || matchMedia('(prefers-reduced-motion: reduce)').matches || scrollY > innerHeight * 0.4;
    if (skip) { setStep('gone'); opening.start(); return; }
    root.classList.add('is-opening', 'is-locked');
    const cards = [...box.current!.querySelectorAll<HTMLElement>('.opening-card')];
    let out = 0;
    const leave = () => {
      clearInterval(tick);
      cards.forEach((c) => c.style.setProperty('--p', '1'));
      // The name travels to its place in the header
      const to = document.querySelector('.header .brand')?.getBoundingClientRect(), from = name.current!.getBoundingClientRect();
      if (to?.width) name.current!.style.transform = `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height / 2 - from.top - from.height / 2}px) scale(${to.width / from.width})`;
      setStep('leave');
      root.classList.remove('is-locked');
      window.setTimeout(() => opening.start(), 540);
      out = window.setTimeout(() => { root.classList.remove('is-opening'); setStep('gone'); }, 950);
    };
    const tick = window.setInterval(() => {
      const parts = opening.parts(), now = performance.now();
      cards.forEach((c, i) => c.style.setProperty('--p', String(parts[i] ?? 0)));
      if (now > MOST || (now > LEAST && parts.length === cards.length && parts.every((x) => x === 1))) leave();
    }, 120);
    return () => { clearInterval(tick); clearTimeout(out); root.classList.remove('is-opening', 'is-locked'); opening.start(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (step === 'gone' || !home) return null;
  return (
    <div ref={box} className={`opening${step === 'leave' ? ' is-leaving' : ''}`} role="status" aria-label="Loading">
      <div className="opening-row" aria-hidden="true">
        {ourFilms.map((f, i) => (
          <span key={f.id} className="opening-slot" style={{ '--i': i } as React.CSSProperties}>
            <span className="opening-card"><img src={`/film/${f.id}-tall.webp`} alt="" width={692} height={1152} /></span>
          </span>
        ))}
        <span className="opening-run"><span className="opening-bead" /></span>
      </div>
      <p ref={name} className="opening-name">{site.brand}</p>
    </div>
  );
}
