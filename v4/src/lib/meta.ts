export interface Meta { title: string; description: string }

export const routes: Record<string, Meta> = {
  '/': { title: 'AI ads and Meta campaigns for brands | Logician Creatives',
    description: 'Studio-quality ads made with AI or mixed with real footage, and run on Meta from content topic to paying client. By Suraj Kumar and team.' },
  '/services/ai-ads': { title: 'AI ads and hybrid ads for brands | Logician Creatives',
    description: 'Product films, reels and launch ads made fully in AI or mixed with real footage. Choose what gets filmed and what gets generated to fit your budget.' },
  '/services/meta-ads': { title: 'Meta ads, from content topic to client | Logician Creatives',
    description: 'We plan the topics, make the ads, build the landing page and follow up the leads on Facebook and Instagram.' },
  '/services/video-editing': { title: 'AI ads, films and video editing | Logician Creatives',
    description: 'Watch the full library: AI ads and films, reels, promos and podcasts by Suraj Kumar and team. Video edits typically take 24 to 48 hours.' },
  '/services/web-dev': { title: 'Website design and development | Logician Creatives',
    description: 'Business sites, landing pages, shops and portfolios. A landing page takes one to two weeks.' },
  '/services/ai-agents': { title: 'AI agents and automation | Logician Creatives',
    description: 'Support chatbots, sales assistants, document processing and email automation, built around how you already work.' },
  '/careers': { title: 'Careers | Logician Creatives', description: 'Open roles at Logician Creatives.' },
  '/privacy': { title: 'Privacy policy | Logician Creatives', description: 'How Logician Creatives handles your footage, code and data.' },
  '/terms': { title: 'Terms of service | Logician Creatives', description: 'The terms for working with Logician Creatives.' },
};

export const metaFor = (path: string): Meta =>
  routes[path.replace(/(.)\/$/, '$1')] ?? { title: 'Page not found | Logician Creatives', description: 'This page does not exist.' };
