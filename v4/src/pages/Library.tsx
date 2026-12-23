import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Tabs, VideoGrid } from '@/components/VideoGrid';
import { allAi, allEdits } from '@/lib/videos';

type Show = 'all' | 'edits' | 'ai';
type Shape = 'any' | 'wide' | 'tall';

export function Library() {
  const [params, setParams] = useSearchParams();
  const q = params.get('show');
  const show: Show = q === 'ai' || q === 'edits' ? q : 'all';
  const [shape, setShape] = useState<Shape>('any');
  const pool = show === 'ai' ? allAi : show === 'edits' ? allEdits : [...allAi, ...allEdits];
  const videos = pool.filter((v) => shape === 'any' || v.wide === (shape === 'wide'));

  return (
    <main className="page">
      <div className="wrap">
        <div className="page-head">
          <h1>AI ads, films and edits</h1>
          <p>Ads and films made with AI, plus reels, promos and podcasts we cut from real footage.</p>
        </div>
        <div className="bar">
          <Tabs<Show> label="Type of work" value={show} onChange={(v) => setParams(v === 'all' ? {} : { show: v }, { replace: true, preventScrollReset: true })}
            options={[{ value: 'all', label: 'Everything', count: allEdits.length + allAi.length }, { value: 'ai', label: 'AI ads and films', count: allAi.length }, { value: 'edits', label: 'Filmed and edited', count: allEdits.length }]} />
          <Tabs<Shape> label="Shape" value={shape} onChange={setShape}
            options={[{ value: 'any', label: 'Any shape' }, { value: 'wide', label: 'Wide' }, { value: 'tall', label: 'Vertical' }]} />
        </div>
        <VideoGrid videos={videos} />
      </div>
      <div className="wrap">
        <div className="page-cta"><h2>Want something like this?</h2><Link className="button" to="/#contact">Plan my ad</Link></div>
      </div>
    </main>
  );
}
