/** Keeps the moving scenes smooth on slower phones and computers. */

/** Watches frame times and lowers the drawing resolution when they are too long. Stops if that does not help,
 *  because then something else sets the pace (a phone in low power mode runs at 30 frames a second, for example). */
export function governor(min: number, apply: () => void) {
  const g = { q: 1, tick };
  let times: number[] = [], skip = 12, drops = 0, before = 0, from = 1;
  function tick(ms: number) {
    if (ms > 250 || ms <= 0) return;
    if (skip > 0) { skip--; return; }
    if (times.push(ms) < 13) return;
    const mid = times.sort((a, b) => a - b)[6]; times = [];
    if (mid < 20.5) { drops = 0; skip = 12; return; }
    if (!drops) { before = mid; from = g.q; }
    // Two steps down and no faster: go back to the sharp picture and look again much later
    if (drops >= 2 && mid > before * 0.9) { g.q = from; drops = 0; skip = 1200; apply(); return; }
    if (g.q <= min) { skip = 600; drops = 0; return; }
    g.q = Math.max(min, g.q * 0.78); drops++; skip = 6; apply();
  }
  return g;
}

/** Pixels per CSS pixel: as sharp as the screen up to `most`, but never more than `budget` pixels in all. */
export const density = (w: number, h: number, most: number, budget: number) => Math.min(devicePixelRatio || 1, most, Math.sqrt(budget / Math.max(1, w * h)));

const refused = new WeakMap<HTMLVideoElement, number>();
/** Plays or pauses a silent film. If the browser refuses, waits two seconds before asking again. */
export function wake(v: HTMLVideoElement, yes: boolean) {
  if (!yes) { if (!v.paused) v.pause(); return; }
  if (!v.paused || performance.now() < (refused.get(v) ?? 0)) return;
  v.play().catch(() => refused.set(v, performance.now() + 2000));
}

/** Whether the connection can carry the sharp films. Browsers that do not say are taken as fast. */
export function fast() {
  const net = (navigator as { connection?: { downlink?: number; saveData?: boolean; effectiveType?: string } }).connection;
  return !net || !(net.saveData || (net.downlink ?? 8) < 4 || (net.effectiveType && net.effectiveType !== '4g'));
}

/** The version of a film to open with sound: full quality only where the screen shows it and the connection keeps up. */
export function filmSize() {
  const net = (navigator as { connection?: { downlink?: number; saveData?: boolean; effectiveType?: string } }).connection;
  const speed = net?.downlink ?? 8;
  if (innerWidth <= 700 || net?.saveData || speed < 5 || (net?.effectiveType && net.effectiveType !== '4g')) return '-small';
  return screen.width * devicePixelRatio >= 3000 && speed >= 10 ? '-4k' : '';
}
