import { useEffect, useRef, useState } from 'react';

/** Our own film, rendered in Blender (see motion/one_product.py). Each world lasts two seconds. */
const worlds = ['Headphones', 'Perfume', 'Flask', 'Cold drink', 'Lipstick'];
const EACH = 2;

export function Worlds() {
  const video = useRef<HTMLVideoElement>(null);
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    const v = video.current!;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !still) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
    io.observe(v);
    let raf = 0;
    const tick = () => { raf = requestAnimationFrame(tick); if (!v.paused) setAt(Math.min(worlds.length - 1, Math.floor((v.currentTime + 0.02) / EACH))); };
    tick();
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  // Choosing a world keeps the film inside it until another is chosen.
  useEffect(() => {
    if (!held) return;
    const v = video.current!;
    const from = at * EACH;
    let raf = 0;
    const stay = () => { raf = requestAnimationFrame(stay); if (v.currentTime > from + EACH - 0.07 || v.currentTime < from - 0.05) v.currentTime = from + 0.01; };
    stay();
    return () => cancelAnimationFrame(raf);
  }, [held, at]);
  const pick = (n: number) => {
    if (held && n === at) { setHeld(false); return; }
    setHeld(true); setAt(n); video.current!.currentTime = n * EACH + 0.01;
  };
  return (
    <section className="worlds" aria-labelledby="worlds-title">
      <video ref={video} src="/film/any-product.mp4" poster="/film/any-product.webp" muted loop playsInline preload="metadata" aria-label="Headphones in a dark studio, a perfume on an evening sea, a flask in a desert, a cold drink among ice, and a lipstick on red silk." />
      <h2 id="worlds-title"><span>Any product.</span> <span>Any world.</span></h2>
      <div className="worlds-foot">
        <p>None of these products exist. We built each one, and the place around it, for this page.</p>
        <div role="group" aria-label="Hold the film on one product">{worlds.map((w, n) => <button key={w} type="button" aria-pressed={held && n === at} className={n === at ? 'is-on' : ''} onClick={() => pick(n)}>{w}</button>)}</div>
      </div>
    </section>
  );
}
