import { Link, useParams } from 'react-router-dom';
import data from '@/data/portfolio.json';
import { NotFound } from './Simple';

interface Item { id: string; title: string; description: string; metadata: { url?: string; stack?: string; features?: string[]; integrations?: string[]; platform?: string } }
interface Service { slug: string; categories: { id: string; title: string; description: string; items: Item[] }[] }

const heads: Record<string, { title: string; text: string }> = {
  'web-dev': { title: 'Websites that load fast and bring in enquiries', text: 'Business sites, landing pages, shops and portfolios. A landing page takes one to two weeks, a full platform four to eight.' },
  'ai-agents': { title: 'AI agents for the work you repeat every day', text: 'Chat, documents, email and reporting, connected to the tools you already use.' },
};

/** Sample links in the data file are not real projects, so they are never shown as links. */
const realUrl = (u?: string) => (u && !/yourdomain\.com|example\.com/.test(u) ? u : undefined);

export function ServicePage() {
  const { slug = '' } = useParams();
  const service = (data.services as unknown as Service[]).find((s) => s.slug === slug);
  const head = heads[slug];
  if (!service || !head) return <NotFound />;

  return (
    <main className={`page ${slug === 'web-dev' ? 'is-web' : 'is-agents'}`}>
      <div className="wrap">
        <div className="page-head"><h1>{head.title}</h1><p>{head.text}</p></div>
        {service.categories.map((c) => (
          <section key={c.id} className="group">
            <div><h2>{c.title}</h2><p>{c.description}</p></div>
            <ul>
              {c.items.map((i) => {
                const url = realUrl(i.metadata.url);
                const facts = [...(i.metadata.features ?? []), ...(i.metadata.integrations ?? []).map((n) => `Works with ${n}`)];
                return (
                  <li key={i.id}>
                    <h3>{i.title}</h3><p>{i.description}</p>
                    <ul className="facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
                    {(i.metadata.stack || i.metadata.platform) && <p className="built">{i.metadata.stack ? `Built with ${i.metadata.stack.replaceAll(' + ', ', ')}` : `Runs on ${i.metadata.platform}`}</p>}
                    {url && <a href={url} target="_blank" rel="noopener noreferrer">Visit the site</a>}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <div className="page-cta"><h2>Have one in mind?</h2><Link className="button" to="/#contact">Start a project</Link></div>
      </div>
    </main>
  );
}
