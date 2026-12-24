import { useEffect, useRef, useState } from 'react';
import { createRoom, type Room as RoomView } from '@/lib/room';
import { ourFilms } from './Films';
import { useFilmBox } from './FilmBox';

const PlayMark = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>;

/** Opening: our five films stand in one bright room, and scrolling carries them out to the sea. */
export function Room() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const view = useRef<RoomView | null>(null);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const [wide, setWide] = useState(true);
  const [hot, setHot] = useState(-1);
  const play = useFilmBox();

  useEffect(() => {
    const el = track.current!, root = document.documentElement;
    const room = matchMedia('(prefers-reduced-motion: reduce)').matches ? null : createRoom(canvas.current!, ourFilms.map((f) => f.id), () => setReady(true));
    view.current = room;
    setLive(!!room);
    const scroll = () => {
      const r = el.getBoundingClientRect(), p = room ? Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))) : 0;
      room?.to(p);
      room?.run(!document.hidden && r.bottom > 0);
      setWide(p < 0.015);
      if (p >= 0.015) { setHot(-1); room?.hover(-1); }
      // The header is dark while it sits on the bright room
      root.classList.toggle('is-room', room ? p < 0.68 : r.bottom > 50);
    };
    const ro = new ResizeObserver(scroll); ro.observe(el);
    addEventListener('scroll', scroll, { passive: true });
    document.addEventListener('visibilitychange', scroll);
    scroll();
    return () => { ro.disconnect(); removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', scroll); root.classList.remove('is-room'); room?.dispose(); view.current = null; };
  }, []);

  const over = (x: number, y: number) => { const n = view.current?.hit(x, y) ?? -1; view.current?.hover(n); setHot(n); };

  return (
    <section ref={track} data-shot="open" data-fade className={`room${live ? ' is-live' : ''}${ready ? ' is-ready' : ''}${wide ? ' is-wide' : ''}`}>
      <div className="room-stage">
        <canvas ref={canvas} aria-hidden="true" className={hot >= 0 ? 'is-hot' : ''}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const b = e.currentTarget.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
            view.current?.point(x / b.width * 2 - 1); over(x, y);
            chip.current!.style.translate = `${x}px ${y}px`;
          }}
          onPointerLeave={() => { setHot(-1); view.current?.hover(-1); view.current?.point(0); }}
          onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(), n = view.current?.hit(e.clientX - b.left, e.clientY - b.top) ?? -1; if (n >= 0) play(ourFilms[n].id); }} />
        <ul className="room-still">
          {ourFilms.map((f) => <li key={f.id}><button type="button" onClick={() => play(f.id)} aria-label={`Play ${f.name}`}><img src={`/film/${f.id}-tall.webp`} alt="" width={692} height={1152} /></button></li>)}
        </ul>
        <div className="room-open">
          <p>We make AI and hybrid ads for brands, then run them on Meta to bring in leads and customers.</p>
          <h1><span>Ads that <span className="last">sel<span className="perch">l<img src="/cut/bird.webp" alt="" width={216} height={274} /></span></span></span></h1>
        </div>
        <span ref={chip} className={`room-chip${hot >= 0 ? ' is-on' : ''}`} aria-hidden="true"><b><PlayMark />Play</b></span>
      </div>
    </section>
  );
}
