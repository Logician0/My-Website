import { useEffect, useRef, useState } from 'react';
import { filmSize } from '@/lib/smooth';

/** Five short films we made in code and 3D for this site, with a voiceover, music and sound (see motion/). */
export const ourFilms = [
  { id: 'after-us', name: 'Your life, after hiring us', text: 'One flight, no cuts. From doing everything yourself to doing what you love.', alt: 'At dusk an orange bird sits on a wire above a shop, a start-up and a small studio. Their lights go out, the other birds leave and the wire turns into a falling sales line. The camera flies into the bird’s eye, past empty cinema seats and into a storm of open windows. One click clears it. Ads for many products fold into a flock that crosses a city, reaches a rooftop at dawn where the owner is back at a desk building paper birds, and forms the name Logician Creatives.' },
  { id: 'one-look', name: 'One look', text: 'A grey shelf where everything looks the same, until one color makes a brand easy to remember.', alt: 'An orange dot hops across a grey world of products. A cup, a sneaker, a phone and a house take on color one by one, then the whole world turns orange.' },
  { id: 'make-them-stop', name: 'Make them stop', text: 'What a good ad does to someone who is scrolling. They look, want it, buy it and bring friends.', alt: 'A wall of scrolling ads bursts into thousands of beads. The beads become a dot, an eye, a sneaker, a shopping bag and a crowd.' },
  { id: 'whole-campaign', name: 'One photo, a whole campaign', text: 'One plain snapshot. We show the product, use it, ride into battle with it and stand on top of it.', alt: 'A snapshot of a man holding a drink. A cursor cuts him out, then picks new places and new clothes: an evening terrace, then a neon street and a puffer jacket. He holds out the can and drinks it. Beads sweep in a battlefield, where he rides a horse in armor and swings a giant can as a hammer. The cursor lifts him by the collar and sets him down on top of a giant can, and the camera pulls back to a city full of his ads.' },
  { id: 'click-to-customer', name: 'From click to customer', text: 'We test a few ads and keep the winner. People tap, ask and buy.', alt: 'Marbles roll past three burger ads. The best ad stays, the marbles tap an order button, pass a question and its answer, and roll into a shop.' },
];

/** Films that play from YouTube when someone opens them. The others play from this site. */
export const onYouTube: Record<string, string> = {};

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** One film that loads when it is near and plays only while it is on screen. */
export function OurFilm({ id, onEnd, bar, loop = false }: { id: string; onEnd?: () => void; bar?: (part: number) => void; loop?: boolean }) {
  const film = ourFilms.find((f) => f.id === id)!;
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState('');
  const [paused, setPaused] = useState(true);
  const [sound, setSound] = useState(false);
  const stopped = useRef(false);
  const seen = useRef(false);
  useEffect(() => {
    const v = video.current!;
    stopped.current = calm();
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSrc(`x${filmSize()}`); near.disconnect(); } }, { rootMargin: '900px 0px' });
    const on = new IntersectionObserver(([e]) => { seen.current = e.isIntersecting; if (e.isIntersecting && !stopped.current) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 });
    near.observe(v); on.observe(v);
    return () => { near.disconnect(); on.disconnect(); };
  }, []);
  useEffect(() => {
    if (src && seen.current && !stopped.current) video.current!.play().catch(() => {});
  }, [src, id]);
  const toggle = () => {
    const v = video.current!;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {}); else v.pause();
  };
  // Browsers only allow sound after a click, so films start silent. The first click plays this one from the top.
  const listen = () => {
    const v = video.current!;
    v.muted = sound;
    setSound(!sound);
    if (sound) return;
    v.currentTime = 0;
    stopped.current = false;
    v.play().catch(() => {});
  };
  const fill = () => {
    const v = video.current as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
    if (v.requestFullscreen) v.requestFullscreen().catch(() => {}); else v.webkitEnterFullscreen?.();
  };
  return (
    <div className="ourfilm">
      <video ref={video} src={src ? `/film/${id}${src.slice(1)}.mp4` : undefined} poster={`/film/${id}.webp`} muted={!sound} playsInline loop={loop} preload="auto" aria-label={film.alt}
        onPlay={() => setPaused(false)} onPause={() => setPaused(true)} onEnded={onEnd}
        onTimeUpdate={(e) => bar?.(e.currentTarget.currentTime / (e.currentTarget.duration || 1))} />
      <div className="ourfilm-keys">
        <button type="button" className={sound ? '' : 'is-wide'} onClick={listen} aria-label={sound ? 'Mute film' : undefined}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5v5h3.4L12 18.5v-13L7.4 9.5z" fill="currentColor" />
            <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.7 7.7 0 0 1 0 10.8" />
          </svg>
          {!sound && <span>Play with sound</span>}
        </button>
        <button type="button" onClick={toggle} aria-label={paused ? 'Play film' : 'Pause film'}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">{paused ? <path d="M7 4.5v15l12-7.5z" /> : <path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z" />}</svg>
        </button>
        <button type="button" onClick={fill} aria-label="Full screen">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
      </div>
    </div>
  );
}
