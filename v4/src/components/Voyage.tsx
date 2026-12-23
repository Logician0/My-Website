import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { stage } from '@/lib/room';
import { createSea, type Sea } from '@/lib/sea';
import { site } from '@/lib/site';
import { ourFilms } from './Films';
import { useFilmBox } from './FilmBox';

interface Stop { shot: string; a: number; b: number; el: HTMLElement | null; fade: boolean; shown: number }

const pageShot = (path: string) => (path.includes('ai-ads') ? 'page-ai' : path.includes('meta-ads') ? 'page-meta' : path.includes('web-dev') ? 'page-web'
  : path.includes('video-editing') || path.includes('ai-agents') ? 'page-work' : 'page-plain');
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** The sea behind every page. Sections marked with data-shot say where the camera should be when they are on screen. */
export function Voyage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const peek = useRef<HTMLSpanElement>(null);
  const play = useFilmBox();
  const { pathname } = useLocation();
  const path = useRef(pathname); path.current = pathname;
  const measure = useRef(() => {});

  useEffect(() => {
    const root = document.documentElement, c = canvas.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 700px)').matches;
    let sea: Sea | null = null;
    try {
      sea = createSea(c, ['after-us', 'one-look', 'make-them-stop', 'whole-campaign', 'click-to-customer'], phone ? site.brand.split(' ') : [site.brand], still, () => root.classList.add('sea-ready'));
    } catch (e) { console.error(e); }
    if (!sea) { root.classList.add('no-sea'); return; }
    const s = sea; stage.sea = s;
    let stops: Stop[] = [], at = scrollY, raf = 0, last = 0, over = -1, awake = true;

    measure.current = () => {
      const vh = innerHeight, all = [...document.querySelectorAll<HTMLElement>('[data-shot]')];
      if (!all.length) {
        const name = pageShot(path.current), end = Math.max(1, root.scrollHeight - vh);
        stops = [{ shot: name, a: 0, b: 0, el: null, fade: false, shown: 1 }, { shot: `${name}-end`, a: end, b: end, el: null, fade: false, shown: 1 }];
        return;
      }
      stops = all.map((el) => {
        const r = el.getBoundingClientRect(), top = r.top + scrollY, spare = r.height - vh;
        const fade = el.hasAttribute('data-fade');
        // Tall sections hold the shot while they pass. Short ones hold it when they are centered.
        return { shot: el.dataset.shot!, a: fade ? top : Math.min(top + spare / 2, top - vh * 0.25), b: spare > 0 ? top + spare * (fade ? 1 : 0.88) : top + spare / 2, el, fade, shown: -1 };
      });
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      const jump = Math.abs(scrollY - at) > innerHeight * 6;
      at = still || jump ? scrollY : at + (scrollY - at) * (1 - Math.exp(-dt * 9));
      if (!stops.length) return;
      let i = 0; while (i < stops.length - 1 && at >= stops[i + 1].a) i++;
      const from = stops[i], to = stops[Math.min(i + 1, stops.length - 1)];
      let part = from === to ? 0 : smooth(clamp((at - from.b) / Math.max(1, to.a - from.b)));
      if (still) part = Math.round(part);
      s.play(from.shot, to.shot, part);
      s.run(awake && !stage.covered); // Nothing to draw while the room hides the water
      const now = part > 0.5 ? to.shot : from.shot;
      root.classList.toggle('is-morning', now === 'contact' || now === 'close');
      for (const x of stops) if (x.fade && x.el) {
        const off = at < x.a ? x.a - at : at > x.b ? at - x.b : 0, v = Math.round(clamp(1.12 - off / (innerHeight * 0.3)) * 100) / 100;
        if (v !== x.shown) { x.shown = v; x.el.style.setProperty('--show', String(v)); x.el.classList.toggle('is-gone', v === 0); }
      }
    };

    const free = (e: Event) => path.current === '/' && !stage.covered && !(e.target as HTMLElement).closest('a, button, input, textarea, summary, label, dialog, header, .solid');
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      s.point(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
      const now = free(e) && root.classList.contains('sea-films') ? s.hit(e.clientX, e.clientY) : -1;
      if (now !== over) { over = now; root.classList.toggle('is-over', over >= 0); if (over >= 0) peek.current!.textContent = ourFilms[over] ? `Play ${ourFilms[over].name}` : ''; }
      if (over >= 0) peek.current!.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    };
    const click = (e: MouseEvent) => { if (!free(e) || !root.classList.contains('sea-films')) return; const n = s.hit(e.clientX, e.clientY); if (n >= 0) play(['after-us', 'one-look', 'make-them-stop', 'whole-campaign', 'click-to-customer'][n]); };
    // Films can only be opened from the water while the opening is on screen
    const near = () => { over = -1; root.classList.remove('is-over'); root.classList.toggle('sea-films', path.current === '/' && scrollY < (document.getElementById('services')?.offsetTop ?? 0) - innerHeight * 0.7); };
    // Rest while a film or a video is open, or the tab is hidden
    const rest = () => { stage.paused = !!document.querySelector('dialog[open]'); awake = !document.hidden && !stage.paused; if (!awake) s.run(false); };
    const watch = new MutationObserver(rest); watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
    const ro = new ResizeObserver(() => measure.current()); ro.observe(document.body);
    const lost = (e: Event) => { e.preventDefault(); awake = false; s.run(false); stage.sea = null; root.classList.add('no-sea'); };
    measure.current(); near(); rest(); raf = requestAnimationFrame(loop);
    addEventListener('pointermove', move, { passive: true }); addEventListener('click', click); addEventListener('scroll', near, { passive: true });
    document.addEventListener('visibilitychange', rest); c.addEventListener('webglcontextlost', lost);
    return () => {
      cancelAnimationFrame(raf); watch.disconnect(); ro.disconnect(); c.removeEventListener('webglcontextlost', lost); s.dispose(); stage.sea = null; stage.paused = false;
      removeEventListener('pointermove', move); removeEventListener('click', click); removeEventListener('scroll', near); document.removeEventListener('visibilitychange', rest);
      root.classList.remove('sea-ready', 'sea-films', 'is-over', 'is-morning');
    };
  }, [play]);

  useEffect(() => { const t = requestAnimationFrame(() => { measure.current(); dispatchEvent(new Event('scroll')); }); return () => cancelAnimationFrame(t); }, [pathname]);

  return <><canvas ref={canvas} className="sea" aria-hidden="true" /><span ref={peek} className="peek" aria-hidden="true" /></>;
}
