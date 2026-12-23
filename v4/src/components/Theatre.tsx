import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { Video } from '@/lib/videos';

type Play = (list: Video[], id: string) => void;
const Ctx = createContext<Play>(() => {});
export const useTheatre = () => useContext(Ctx);

/** Full-screen player. Any clip on the site opens here with sound. */
export function TheatreProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [list, setList] = useState<Video[]>([]);
  const [index, setIndex] = useState(0);
  const video = list[index];

  const play = useCallback<Play>((next, id) => {
    setList(next);
    setIndex(Math.max(0, next.findIndex((v) => v.id === id)));
    ref.current?.showModal();
    document.documentElement.classList.add('is-locked');
  }, []);

  const step = useCallback((d: number) => setIndex((i) => (i + d + list.length) % (list.length || 1)), [list.length]);

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [video, step]);

  const onClose = () => {
    setList([]);
    document.documentElement.classList.remove('is-locked');
  };

  return (
    <Ctx.Provider value={play}>
      {children}
      <dialog ref={ref} className="theatre" aria-label="Video player" onClose={onClose}
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}>
        {video && (
          <div className={`theatre-body ${video.wide ? 'is-wide' : 'is-tall'}`}>
            <div className="theatre-frame">
              <iframe key={video.id} title={video.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
                src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`} />
            </div>
            <div className="theatre-bar">
              <p aria-live="polite"><strong>{video.title}</strong><span>{index + 1} of {list.length}</span></p>
              <div className="theatre-controls">
                <button type="button" onClick={() => step(-1)} aria-label="Previous video"><ArrowLeft /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next video"><ArrowRight /></button>
                <button type="button" onClick={() => ref.current?.close()} aria-label="Close player"><X /></button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </Ctx.Provider>
  );
}
