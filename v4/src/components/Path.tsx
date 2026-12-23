import { useState } from 'react';
import { Link } from 'react-router-dom';
import { plans } from '@/lib/campaign';
import { setBrief } from '@/lib/brief';

/** One topic followed to a customer, for a business the visitor picks. */
export function Path({ id }: { id?: string }) {
  const [at, setAt] = useState(0);
  const p = plans[at];
  const stages = [
    { name: 'Topic', line: p.topics[0], text: 'We post ideas your buyers care about and see which one they answer.' },
    { name: 'Ad', line: p.hook, text: 'The best one becomes an ad, cut with several openings to test on Meta.' },
    { name: 'Page', line: p.page.title, text: "The click opens a page that keeps the ad's promise and asks for one thing." },
    { name: 'Client', line: p.chat.done, text: 'Every lead gets a quick reply, so interest turns into a sale or a booking.' },
  ];
  return (
    <section id={id} className="wrap path">
      <h2>From a topic to a client</h2>
      <p className="path-pick" role="group" aria-label="Example business">For example, {plans.map((x, i) => <button key={x.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.label.toLowerCase()}</button>)}</p>
      <ol key={p.id}>
        {stages.map((s) => <li key={s.name}><h3>{s.name}</h3><p className="path-line">{s.line}</p><p className="quiet">{s.text}</p></li>)}
      </ol>
      <Link className="link" to="/#contact" onClick={() => setBrief({ kind: 'Meta ads', text: `Business type: ${p.label}\nWhat we sell: \nWho buys it: \nWhat a new customer is worth to us: ` })}>Plan a campaign</Link>
    </section>
  );
}
