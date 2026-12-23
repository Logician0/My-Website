import data from '@/data/portfolio.json';

export interface Video { id: string; title: string; category: string; wide: boolean; ai: boolean; thumb: string }

type Raw = { youtubeId?: string; title: string; category?: string; ratio?: string; customThumb?: string };
const round = data.servicesRound as unknown as Record<string, Raw[]>;

const toVideo = (v: Raw, ai: boolean): Video => ({
  id: v.youtubeId!,
  title: v.title,
  category: v.category ?? 'Edit',
  wide: v.ratio !== '9/16',
  ai,
  thumb: v.customThumb || `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`,
});

const collect = (keys: string[], ai: boolean) => {
  const seen = new Map<string, Video>();
  for (const key of keys)
    for (const v of round[key] ?? [])
      if (v.youtubeId && !seen.has(v.youtubeId)) seen.set(v.youtubeId, toVideo(v, ai));
  return [...seen.values()];
};

export const featuredEdits = collect(['desktopVideos'], false);
/** Brand work leads. Anything added in /admin follows in its own order. */
const lead = ['6b2dVBPYFFM', 'rnsWH6Ca6A8', 'fIzQwzJaHjY', 'GM1W-e-oQAM'];
const brandFirst = (list: Video[]) => [...lead.flatMap((id) => list.filter((v) => v.id === id)), ...list.filter((v) => !lead.includes(v.id))];
export const featuredAi = brandFirst(collect(['desktopAiVideos'], true));
export const allEdits = collect(['allHorizontalVideos', 'allVerticalVideos', 'desktopVideos', 'mobileHorizontalVideos', 'mobileVerticalVideos'], false);
/** Political satire sits badly next to brand work, so it is left out of the library. */
const hidden = ['_JjTP513Omc'];
export const allAi = brandFirst(collect(['allAiVideos', 'desktopAiVideos', 'mobileHorizontalAiVideos', 'mobileVerticalAiVideos'], true)).filter((v) => !hidden.includes(v.id));

const aspect = (v: Video) => (v.wide ? 16 / 9 : 9 / 16);

/** Arrange videos into rows that share one height and fill the full width. */
export function toRows(list: Video[], perRow = 2.8): Video[][] {
  const total = list.reduce((n, v) => n + aspect(v), 0);
  const rows: Video[][] = Array.from({ length: Math.max(1, Math.round(total / perRow)) }, () => []);
  const width = (r: Video[]) => r.reduce((n, v) => n + aspect(v), 0);
  const shortest = () => rows.reduce((a, b) => (width(b) < width(a) - 0.01 ? b : a));
  list.filter((v) => v.wide).forEach((v) => shortest().push(v));
  list.filter((v) => !v.wide).forEach((v) => {
    const row = shortest();
    // Vary where the wide clip sits from row to row.
    const i = rows.indexOf(row) % 3;
    if (i === 0) row.push(v);
    else if (i === 1) row.unshift(v);
    else row.splice(row.length > 1 ? row.length : 0, 0, v);
  });
  return rows.filter((r) => r.length);
}
