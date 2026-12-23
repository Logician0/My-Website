import { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { toRows, type Video } from '@/lib/videos';
import { useTheatre } from './Theatre';

function Thumb({ video }: { video: Video }) {
  // YouTube keeps a true vertical frame for most Shorts. Fall back when it is missing.
  const sources = [
    ...(video.wide ? [] : [`https://i.ytimg.com/vi/${video.id}/oardefault.jpg`]),
    video.thumb,
    `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`,
  ];
  const [i, setI] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  const next = () => setI((n) => Math.min(n + 1, sources.length - 1));
  // A missing YouTube thumbnail arrives as a 120px placeholder, not as an error.
  const check = (img: HTMLImageElement) => { if (img.naturalWidth > 0 && img.naturalWidth <= 120) next(); };
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) return;
    if (img.naturalWidth === 0) next(); else check(img);
  }, [i]);
  return <img ref={ref} src={sources[i]} alt="" loading="lazy" decoding="async" onError={next} onLoad={(e) => check(e.currentTarget)} />;
}

function Tile({ video, list }: { video: Video; list: Video[] }) {
  const play = useTheatre();
  const [preview, setPreview] = useState(false);
  const [ready, setReady] = useState(false);
  const timer = useRef<number>(0);

  const start = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = window.setTimeout(() => setPreview(true), 280);
  };
  const stop = () => { clearTimeout(timer.current); setPreview(false); setReady(false); };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button type="button" className={`tile ${video.wide ? 'is-wide' : 'is-tall'}`} onPointerEnter={start} onPointerLeave={stop}
      onClick={() => { stop(); play(list, video.id); }} aria-label={`Play ${video.title}`}>
      <Thumb video={video} />
      {preview && (
        <iframe className={ready ? 'is-ready' : ''} tabIndex={-1} aria-hidden="true" title="" allow="autoplay; encrypted-media"
          onLoad={() => window.setTimeout(() => setReady(true), 900)}
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${video.id}&playsinline=1&rel=0&disablekb=1`} />
      )}
      <span className="tile-label"><Play aria-hidden="true" /><span>{video.title}</span></span>
    </button>
  );
}

export function VideoGrid({ videos }: { videos: Video[] }) {
  return (
    <div className="rows">
      {toRows(videos).map((row) => (
        <div className="row" key={row.map((v) => v.id).join()}>
          {row.map((v) => <Tile key={v.id} video={v} list={videos} />)}
        </div>
      ))}
    </div>
  );
}

export function Tabs<T extends string>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string; count?: number }[]; onChange: (v: T) => void;
}) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}{o.count !== undefined && <span>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
