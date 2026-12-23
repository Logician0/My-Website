import { useEffect, useRef, useState } from 'react';
import { listFor, type Film as FilmInfo } from '@/lib/films';
import { useTheatre } from './Theatre';

/** One film. On computers it plays silently while it is the thing in view. A click opens it with sound. */
export function Film({ film, className = '' }: { film: FilmInfo; className?: string }) {
  const play = useTheatre();
  const ref = useRef<HTMLButtonElement>(null);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saving || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let wait = 0;
    const io = new IntersectionObserver(([e]) => {
      clearTimeout(wait);
      if (e.isIntersecting) wait = window.setTimeout(() => setLive(true), 500);
      else { setLive(false); setReady(false); }
    }, { threshold: 0.55 });
    io.observe(ref.current!);
    return () => { io.disconnect(); clearTimeout(wait); };
  }, []);

  useEffect(() => {
    if (!live) return;
    // The player shows its title for a moment. Keep the still up until that has gone.
    const t = setTimeout(() => setReady(true), 4200);
    return () => clearTimeout(t);
  }, [live]);

  return (
    <button ref={ref} type="button" className={`film ${className}`} onClick={() => play(listFor(film.id), film.id)} aria-label={`Play ${film.title}, ${film.kind}`}>
      <span className="film-frame" style={{ aspectRatio: film.ratio }}>
        <img src={`/stills/${film.still}.webp`} alt="" loading="lazy" decoding="async" />
        {live && <iframe className={ready ? 'is-ready' : ''} tabIndex={-1} aria-hidden="true" title="" allow="autoplay; encrypted-media"
          src={`https://www.youtube-nocookie.com/embed/${film.id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${film.id}&playsinline=1&rel=0&disablekb=1`} />}
      </span>
      <span className="film-cap"><span>{film.title}</span><span>{film.kind}</span></span>
    </button>
  );
}
