import { allAi, allEdits, type Video } from './videos';

/** The hand-picked work on the home and AI ads pages. Stills are frames from the films, in public/stills. */
export interface Film { id: string; title: string; kind: string; still: string; ratio: string; tall?: boolean }

export const films = {
  ecosys: { id: '6b2dVBPYFFM', title: 'Ecosys, Diwali', kind: 'Ad for Amazon', still: 'ecosys', ratio: '16 / 9' },
  krishna: { id: 'GM1W-e-oQAM', title: 'Krishna Janmashtami', kind: 'Festival film', still: 'krishna', ratio: '4 / 5', tall: true },
  sun: { id: 's10neE9Q1KY', title: 'What if the Sun turned blue?', kind: 'Film', still: 'sun', ratio: '16 / 9' },
  steam: { id: 'gjJI4x2hoBg', title: 'Steam Support', kind: 'Short film', still: 'steam', ratio: '2.42' },
  reel: { id: 'rnsWH6Ca6A8', title: 'Ecosys, laundry pods', kind: 'Product reel', still: 'reel', ratio: '4 / 5', tall: true },
  money: { id: 'lPUCfxFAUYk', title: 'Money is changing forever', kind: 'Film', still: 'money', ratio: '2.1' },
  jaguar: { id: 'fIzQwzJaHjY', title: 'Jaguar Type 01', kind: 'Concept film, not commissioned', still: 'jaguar-3', ratio: '16 / 9' },
  vadilal: { id: 'Jixhcs-PO7o', title: 'Vadilal', kind: 'Ad', still: 'vadilal', ratio: '9 / 16', tall: true },
  lightlife: { id: 'wyz9Ok6gDyA', title: 'LightLife by Dr Morepen', kind: 'Ad', still: 'lightlife', ratio: '9 / 16', tall: true },
  plix: { id: '0Ph6MpGKq8I', title: 'Plix', kind: 'Ad', still: 'plix', ratio: '9 / 16', tall: true },
} satisfies Record<string, Film>;

export const listFor = (id: string): Video[] => (allAi.some((v) => v.id === id) ? allAi : allEdits);
