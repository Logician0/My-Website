import { Link } from 'react-router-dom';
import { ContactForm } from '@/components/ContactForm';
import { Film } from '@/components/Film';
import { useFilmBox } from '@/components/FilmBox';
import { ourFilms } from '@/components/Films';
import { Room } from '@/components/Room';
import { films } from '@/lib/films';
import { clients, compact, faqs, offers, site, testimonials } from '@/lib/site';

const quotes = ['Ghar Soaps', 'Sahil Gambhir', 'Dr Aditi Govitrikar'].map((n) => testimonials.find((t) => t.name === n)!);

const path = [
  { name: 'Topic', text: 'We post ideas your buyers care about and see which one they answer.' },
  { name: 'Ad', text: 'The best idea becomes an ad, cut with several openings to test.' },
  { name: 'Page', text: "The click opens a page that keeps the ad's promise and asks for one thing." },
  { name: 'Client', text: 'Every lead gets a quick reply, so interest turns into a sale or a booking.' },
];

export function Home() {
  const play = useFilmBox();
  return (
    <main className="home">
      <Room />

      {ourFilms.map((f, i) => (
        <section key={f.id} className="stop reel" data-shot={`film-${i}`} data-fade>
          <div className="cap">
            <img className="still" src={`/film/${f.id}.webp`} alt="" loading="lazy" width={1920} height={1080} />
            <div><h2>{f.name}</h2><p>{f.text}</p></div>
            <button type="button" className="button" onClick={() => play(f.id)} aria-label={`Watch ${f.name} with sound`}>Watch with sound</button>
          </div>
        </section>
      ))}

      <section id="services" className="stop giant" data-shot="ai" data-fade>
        <div className="cap">
          <h2>AI ads</h2><p>{offers[0].text}</p>
          <Link to="/services/ai-ads" className="button">How we make them</Link>
        </div>
      </section>
      <section className="stop giant is-right" data-shot="hybrid" data-fade>
        <div className="cap">
          <h2>Hybrid ads</h2><p>{offers[1].text}</p>
          <Link to="/services/ai-ads" className="button">See the mix</Link>
        </div>
      </section>
      <section id="ads" className="stop giant is-meta" data-shot="meta" data-fade>
        <div className="cap">
          <h2>Meta ads</h2>
          <ol>{path.map((s) => <li key={s.name}><h3>{s.name}</h3><p>{s.text}</p></li>)}</ol>
          <Link to="/services/meta-ads" className="button">See a campaign</Link>
        </div>
      </section>

      <section className="also wrap" data-shot="also">
        <h2>We also make what goes around the ad.</h2>
        <ul>{offers.slice(3).map((o) => <li key={o.title}><Link to={o.to}><h3>{o.title}</h3><p>{o.text}</p><span>{o.link}</span></Link></li>)}</ul>
      </section>

      <section id="work" className="work wrap" data-shot="work">
        <div className="work-head"><h2>Made for real brands</h2><Link className="button" to="/services/video-editing">See all work</Link></div>
        <div className="wall">
          <Film film={films.ecosys} /><Film film={films.jaguar} />
          <Film film={films.reel} /><Film film={films.krishna} /><Film film={{ ...films.vadilal, ratio: '4 / 5' }} />
          <Film film={films.steam} />
        </div>
      </section>

      <section id="clients" className="credits wrap" data-shot="clients">
        <div className="roll">
          <h2>Who we've worked with</h2>
          <ul>{clients.map((c) => <li key={c.name}><span>{c.name}</span><small>{compact(c.followers)} followers</small></li>)}</ul>
        </div>
        <div className="quotes">
          {quotes.map((t) => <figure key={t.name}><blockquote>{t.quote}</blockquote><figcaption><img src={`/images/${t.image}.webp`} alt="" width={56} height={56} loading="lazy" />{t.name}</figcaption></figure>)}
        </div>
      </section>

      <section id="about" className="about wrap" data-shot="about">
        <img src="/my-photo.webp" alt="Suraj Kumar against a cloudy sky" width={1080} height={1080} loading="lazy" />
        <div>
          <h2>I'm Suraj. I run this with my team.</h2>
          <p>I started as a video editor, and it still shows in how our ads are paced. Now we use AI to give brands the locations, sets and effects that used to need a studio budget. We stay on after the ad is made and help it bring in leads.</p>
          <p>So far we've finished {site.stats[0].value} projects for {site.stats[1].value} clients over {site.stats[2].value} years.</p>
        </div>
      </section>

      <section id="faq" className="faq wrap" data-shot="faq">
        <h2>Before you ask</h2>
        <div>{faqs.map((f) => <details key={f.q} name="faq"><summary>{f.q}</summary><p>{f.a}</p></details>)}</div>
      </section>

      <section id="contact" className="contact wrap" data-shot="contact">
        <div>
          <h2>What do you want to sell?</h2>
          <p>Tell us here, or write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
        </div>
        <div className="solid"><ContactForm /></div>
      </section>

      <section className="stop finale" data-shot="close" data-fade aria-hidden="true" />
    </main>
  );
}
