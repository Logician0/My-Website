import { useState } from 'react';
import { Link } from 'react-router-dom';
import { shots } from '@/lib/campaign';
import { setBrief } from '@/lib/brief';

type Side = 'film' | 'make';
const verdict = (n: number) => {
  if (n === 0) return 'Nothing to film. You send product photos and we make every shot.';
  if (n === shots.length) return 'A full production, with a crew and a place for every shot.';
  if (n <= 2) return 'One short shoot. AI covers the places and effects that eat a budget.';
  return 'A bigger shoot, with more days, more kit and more people.';
};

/** The shot list of a 20-second ad. Each line can be filmed or made with AI. */
export function ShotList({ id }: { id?: string }) {
  const [mix, setMix] = useState<Side[]>(shots.map((s) => s.hybrid));
  const filmed = shots.filter((_, i) => mix[i] === 'film');
  const made = shots.filter((_, i) => mix[i] === 'make');
  const names = (l: typeof shots) => l.map((s) => s.name.toLowerCase()).join(', ') || 'nothing';
  return (
    <section id={id} className="wrap shotlist">
      <div className="shotlist-side">
        <h2>Film what matters. Make the rest.</h2>
        <p>Here is a 20-second skincare ad, shot by shot. Choose how each one gets made.</p>
        <div className="shotlist-sum" aria-live="polite">
          <p>{verdict(filmed.length)}</p>
          {filmed.length > 0 && <p className="quiet">You'd need: {filmed.map((s) => s.film.toLowerCase()).join('; ')}.</p>}
        </div>
        <Link className="link" to="/#contact" onClick={() => setBrief({
          kind: filmed.length ? 'Hybrid ad' : 'AI ad',
          text: `I'd like an ad like the 20-second example.\nFilmed: ${names(filmed)}.\nMade with AI: ${names(made)}.\n\nMy product is: `,
        })}>Plan my ad this way</Link>
      </div>
      <ol>
        {shots.map((s, i) => (
          <li key={s.name}>
            <button type="button" onClick={() => setMix((m) => m.map((x, n) => (n === i ? (x === 'film' ? 'make' : 'film') : x)))}
              aria-label={`${s.name}: ${mix[i] === 'film' ? 'filmed' : 'made with AI'}. Switch.`}>
              <span>{s.name}</span>
              <span className="either"><span className={mix[i] === 'film' ? 'is-on' : ''}>Filmed</span><span className={mix[i] === 'make' ? 'is-on' : ''}>AI</span></span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
