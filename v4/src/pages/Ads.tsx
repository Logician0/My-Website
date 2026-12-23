import { Link } from 'react-router-dom';
import { Budget } from '@/components/Budget';
import { Film } from '@/components/Film';
import { OurFilm } from '@/components/Films';
import { Path } from '@/components/Path';
import { ShotList } from '@/components/ShotList';
import { Worlds } from '@/components/Worlds';
import { films } from '@/lib/films';
import { steps } from '@/lib/site';

const End = () => <div className="wrap page-end"><h2>Tell us what you sell.</h2><Link className="button" to="/#contact">Plan my ad</Link></div>;

export function AiAds() {
  return (
    <main className="page is-ai">
      <div className="wrap page-head">
        <h1>AI ads and hybrid ads</h1>
        <p>We make product films, reels and launch ads fully in AI, or mix AI with real footage when a real face will sell it better.</p>
      </div>
      <div className="solo"><OurFilm id="whole-campaign" loop /></div>
      <div className="wrap films">
        <Film film={films.jaguar} className="is-full" />
        <Film film={films.reel} className="is-left" />
        <Film film={films.ecosys} className="is-right" />
      </div>
      <Worlds />
      <ShotList />
      <section className="wrap steps">
        <h2>How we work</h2>
        <ol>{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>
      <End />
    </main>
  );
}

export function MetaAds() {
  return (
    <main className="page is-meta">
      <div className="wrap page-head">
        <h1>Meta ads</h1>
        <p>We choose the topics, make the ads, build the page they open and help you answer the leads, on Facebook and Instagram.</p>
      </div>
      <div className="solo"><OurFilm id="click-to-customer" loop /></div>
      <Path />
      <Budget />
      <End />
    </main>
  );
}
