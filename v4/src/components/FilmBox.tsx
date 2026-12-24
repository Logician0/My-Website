import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { filmSize } from '@/lib/smooth';
import { stream } from '@/lib/stream';
import { onYouTube, ourFilms } from './Films';

const Ctx = createContext<(id: string) => void>(() => {});
export const useFilmBox = () => useContext(Ctx);

/** Plays one of our films over the whole window, with sound. */
export function FilmBox({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const film = ourFilms.find((f) => f.id === id);
  const size = useMemo(() => (id ? filmSize() : ''), [id]);
  useEffect(() => {
    if (!id) return;
    box.current!.showModal();
    if (video.current) return stream(video.current, id, `/film/${id}${size}.mp4`);
  }, [id, size]);
  return (
    <Ctx.Provider value={setId}>
      {children}
      <dialog ref={box} className="filmbox" onClose={() => setId(null)} aria-label={film?.name}>
        {film && <>
          <div className="filmbox-bar"><strong>{film.name}</strong><button type="button" onClick={() => box.current!.close()}>Close</button></div>
          {onYouTube[film.id] ? <iframe title={film.name} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
            src={`https://www.youtube-nocookie.com/embed/${onYouTube[film.id]}?autoplay=1&rel=0&playsinline=1&color=white`} />
          : <video ref={video} poster={`/film/${film.id}.webp`} aria-label={film.alt} controls autoPlay playsInline />}
        </>}
      </dialog>
    </Ctx.Provider>
  );
}
