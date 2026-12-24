/** Opened films play from Cloudflare in the best quality the visitor's connection can hold, up to 4K.
 *  If Cloudflare does not answer, the copy on this site plays instead. */
import type Hls from 'hls.js';

const HOST = import.meta.env.VITE_FILM_HOST ?? 'https://logician-films.logiciancreatives.workers.dev/2026-12-24';

export function stream(video: HTMLVideoElement, id: string, backup: string): () => void {
  let hls: Hls | null = null, over = false;
  const local = () => {
    if (over || video.getAttribute('src') === backup) return;
    const at = video.currentTime;
    clearTimeout(wait); hls?.destroy(); hls = null;
    video.src = backup;
    if (at) video.addEventListener('loadedmetadata', () => { video.currentTime = at; }, { once: true });
    video.play().catch(() => {});
  };
  // No film list after six seconds counts as no answer
  const wait = setTimeout(() => { if (video.readyState < 2) local(); }, 6000);
  const film = `${HOST}/${id}/film.m3u8`;
  if (!HOST) local();
  else import('hls.js').then(({ default: Player }) => {
    if (over || video.getAttribute('src')) return;
    if (Player.isSupported()) {
      // Short buffer, so a better picture shows within seconds. A computer that drops frames gets a smaller one.
      hls = new Player({ maxBufferLength: 8, maxMaxBufferLength: 16, abrEwmaDefaultEstimate: 12e6, capLevelOnFPSDrop: true });
      hls.on(Player.Events.MANIFEST_PARSED, (_, { levels }) => {
        clearTimeout(wait);
        const full = levels.findIndex((l) => l.height === 1080);
        if (full < 0) return;
        hls!.startLevel = full;
        if (Math.min(screen.width, screen.height) < 700) hls!.autoLevelCapping = full; // phones: 1080p is all they can show
      });
      let retried = false;
      hls.on(Player.Events.ERROR, (_, e) => {
        if (!e.fatal) return;
        console.warn('Film stream:', e.type, e.details, e.response?.code, e.error?.message);
        if (retried) return local();
        retried = true; // one more try, then the copy on this site
        if (e.type === Player.ErrorTypes.MEDIA_ERROR) hls!.recoverMediaError();
        else if (video.readyState < 2) setTimeout(() => { hls?.loadSource(film); }, 400);
        else local();
      });
      hls.loadSource(film); hls.attachMedia(video);
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.addEventListener('error', local, { once: true });
      video.src = film; video.play().catch(() => {});
    } else local();
  }, local);
  return () => { over = true; clearTimeout(wait); hls?.destroy(); };
}
