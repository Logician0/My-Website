import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { site } from '@/lib/site';

const Page = ({ title, intro, children }: { title: string; intro: string; children?: ReactNode }) => (
  <main className="page"><div className="wrap prose"><div className="page-head"><h1>{title}</h1><p>{intro}</p></div>{children}</div></main>
);

const Sections = ({ items }: { items: [string, string][] }) => (
  <>{items.map(([h, p]) => <section key={h}><h2>{h}</h2><p>{p}</p></section>)}</>
);

export const Careers = () => (
  <Page title="Careers" intro="There are no open roles right now. New ones will be listed here.">
    <p>If you edit, animate or build and want to say hello anyway, email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
  </Page>
);

export const NotFound = () => (
  <Page title="This page isn't here" intro="The link may be old or mistyped."><p><Link className="button" to="/">Go to the homepage</Link></p></Page>
);

export const Privacy = () => (
  <Page title="Privacy policy" intro="How we protect your data, your code and your footage at Logician Creatives.">
    <Sections items={[
      ['Information we collect', "Beyond basic contact details, we collect 'Project Assets' such as raw video footage, brand guidelines, and specific inputs required for configuring AI agents."],
      ['Handling of assets', 'We treat your intellectual property (raw footage, source code) as strictly confidential. Assets are stored on encrypted local and cloud servers.'],
      ['AI and automation data', 'For AI services, we process data to configure models. We do not use your proprietary business data to train public foundation models without consent.'],
      ['How we use data', 'We use your info strictly to deliver services (video production, web dev), process payments, and communicate. We do not use project data for marketing.'],
      ['Third-party sharing', 'We partner with trusted providers (Vercel, Frame.io, OpenAI). Data is shared only to the extent necessary to fulfill the service.'],
      ['Security measures', 'We employ AES-256 encryption and TLS. We enforce strict access controls and Non-Disclosure Agreements (NDAs) with all team members.'],
      ['Data retention', 'Raw video assets are typically purged 90 days after project completion unless a retainer agreement is in place.'],
      ['Cookies and analytics', 'We use cookies to understand how visitors interact with our portfolio. You can manage your cookie preferences through your browser settings.'],
    ]} />
    <p>Questions about your assets? Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
  </Page>
);

export const Terms = () => (
  <Page title="Terms of service" intro="These terms define the professional relationship between you and Logician Creatives.">
    <Sections items={[
      ['Acceptance of terms', 'By accessing and using our website and services, you accept and agree to be bound by these terms. Usage of specific services (Video, AI) may be subject to additional contracts.'],
      ['Intellectual property', 'Content on this site is property of Logician Creatives. However, upon full payment, full ownership of client projects (final exports, code) is transferred to the client.'],
      ['Prohibited conduct', 'You agree not to use our services for any unlawful purpose. We reserve the right to refuse projects that violate ethical guidelines or promote hate speech.'],
      ['Limitation of liability', 'Logician Creatives is not liable for indirect damages or loss of profits. Our liability is limited to the amount paid for the specific service rendered.'],
    ]} />
    <p>By using our services, you acknowledge that you have read and understood these terms. Last updated: February 2026.</p>
  </Page>
);
