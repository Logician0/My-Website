/** Everything you are likely to edit by hand lives in this file.
 *  Videos and service items live in src/data/portfolio.json (also editable at /admin). */

export const site = {
  url: 'https://logiciancreatives.in',
  brand: 'Logician Creatives',
  name: 'Suraj Kumar',
  email: 'hello@logiciancreatives.com',
  socials: [
    { label: 'YouTube', href: 'https://youtube.com/@logiciancreatives' },
    { label: 'Instagram', href: 'https://www.instagram.com/logiciancreatives/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/suraj-kumar0/' },
    { label: 'X', href: 'https://x.com/Suraj_cix' },
    { label: 'GitHub', href: 'https://github.com/Logician0' },
  ],
  stats: [
    { value: '150+', label: 'projects' },
    { value: '50+', label: 'clients' },
    { value: '5+', label: 'years' },
  ],
};

export const emailjsConfig = {
  service: 'service_s7yikyc',
  template: 'template_nfvwwoo',
  publicKey: 'GQ4FbqViDpRQZkMu1',
};

export const newsletterUrl =
  'https://script.google.com/macros/s/AKfycbyTeaVRbmbLLXNg8yRzb-ayEN8Ex6hX9DSIbWSmJUHIRZbba6Rl1CJ3NtcDhuxBTzI/exec';

export interface Client { name: string; followers: number; image: string }

export const clients: Client[] = [
  { name: 'Sahil Gambhir', followers: 5_900_000, image: 'sahil_gambhir' },
  { name: 'Ghar Soaps', followers: 1_800_000, image: 'ghar_soaps' },
  { name: 'MyPlixLife', followers: 1_500_000, image: 'plix' },
  { name: 'Dr Aditi Govitrikar', followers: 1_400_000, image: 'aditi' },
  { name: 'Anuska Ghosh', followers: 1_300_000, image: 'anuska' },
  { name: 'Jr. Hardik Pandya', followers: 971_000, image: 'jr_hardik' },
  { name: 'Tiya Gambhir', followers: 315_000, image: 'tiya_gambhir' },
  { name: 'Pete Z', followers: 296_000, image: 'pete_z' },
  { name: 'Palak Bharti', followers: 165_000, image: 'palak_bharti' },
  { name: 'The Real Estate Lawyer', followers: 94_000, image: 'relawyer' },
  { name: 'Sharda University', followers: 80_000, image: 'sharda' },
  { name: 'Waryam Singh', followers: 53_000, image: 'waryam_singh' },
  { name: 'LightLife by Dr Morepen', followers: 38_500, image: 'lightlife' },
];

export const totalFollowers = clients.reduce((n, c) => n + c.followers, 0);

export const compact = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.0', '')}M` : `${Math.round(n / 1e3)}K`;

export const testimonials = [
  { name: 'Sahil Gambhir', detail: 'Creator, 5.9M followers', image: 'sahil_gambhir',
    quote: 'Suraj completely transformed my content strategy. His video editing is top-tier, and the storytelling keeps my audience hooked from the first second to the last.' },
  { name: 'Dr Aditi Govitrikar', detail: 'Creator, 1.4M followers', image: 'aditi',
    quote: 'Working with Suraj has been incredible. He understands exactly how to capture the right vibe and deliver content that truly connects with millions of people.' },
  { name: 'Ghar Soaps', detail: 'Brand, 1.8M followers', image: 'ghar_soaps',
    quote: 'The promotional content Suraj created for us was a game changer. The aesthetic, the pacing, and the overall production quality directly contributed to massive spikes in our engagement and sales.' },
  { name: 'MyPlixLife', detail: 'Brand, 1.5M followers', image: 'plix',
    quote: "Suraj doesn't just edit videos; he builds digital experiences. From high-quality web development to flawless content production, he is an absolute powerhouse for any brand looking to scale." },
  { name: 'Jr. Hardik Pandya', detail: 'Creator, 971K followers', image: 'jr_hardik',
    quote: 'Fast, reliable, and incredibly creative. The cinematic edits and smooth transitions Suraj delivers make every piece of content feel premium. Highly recommended!' },
];

export const offers = [
  { title: 'AI ads', to: '/services/ai-ads', link: 'How we make them',
    text: 'Product films, reels and launch ads made fully in AI from your photos and brand, then edited like any studio ad.' },
  { title: 'Hybrid ads', to: '/services/ai-ads', link: 'See the mix',
    text: 'Real people and products on camera, with AI for the places, sets and effects you could not otherwise afford.' },
  { title: 'Meta ads', to: '/services/meta-ads', link: 'See a campaign',
    text: 'Topics, hooks, ads, testing and follow-up on Facebook and Instagram, planned around leads and sales.' },
  { title: 'Video editing', to: '/services/video-editing?show=edits', link: 'See the edits',
    text: 'Reels, podcasts and long-form with colour grading, sound design and motion graphics, in 24 to 48 hours.' },
  { title: 'Websites', to: '/services/web-dev', link: 'See what we build',
    text: 'Landing pages, business sites and shops that load fast and give your ads somewhere good to send people.' },
  { title: 'AI agents', to: '/services/ai-agents', link: 'What agents can do',
    text: 'Chat assistants that answer and qualify leads, so nobody who clicks your ad is left waiting.' },
];

export const steps = [
  { title: 'Brief', text: 'You tell us what you sell, who buys it and what you can spend.' },
  { title: 'Ideas', text: 'We come back with topics, hooks and the right mix of AI and filming.' },
  { title: 'Production', text: 'We generate, film if needed, edit, grade and mix the sound.' },
  { title: 'Launch', text: 'The ads go live on Meta, with a page ready to catch the clicks.' },
  { title: 'Improve', text: 'We keep what brings leads, drop what does not, and make the next round.' },
];

export const tools = [
  ['DaVinci Resolve', 'dr'], ['Creative Cloud', 'cc'], ['Audacity', 'audacity'], ['Midjourney', 'midjurney'],
  ['Higgsfield', 'higgsfield'], ['HeyGen', 'heygen'], ['ElevenLabs', 'elevenlabs'], ['ChatGPT', 'chatgpt'],
  ['Claude', 'claude'], ['Gemini', 'gemini'], ['Grok', 'grok'], ['Notion', 'notion'],
] as const;

export const faqs = [
  { q: 'Will people be able to tell it is AI?', a: 'In a badly made ad, yes. Faces, hands and product labels give it away first, so those are what we check hardest, and what we film for real when the budget allows. That is why many brands choose hybrid.' },
  { q: 'What do you need from me to start?', a: 'Clear photos of your product, your logo, and a few lines on who buys from you and why. If you already have footage, send that too.' },
  { q: 'What does an ad cost?', a: 'It depends on length, how many shots are filmed and how many versions you need. Tell us your budget in the form and we will suggest the mix that fits it.' },
  { q: 'Do you guarantee leads or sales?', a: 'No, and be careful with anyone who does. Results depend on your offer, price and follow-up as well as the ad. We test, read the numbers and improve each round.' },
  { q: 'Do you still take on editing work?', a: 'Yes. Video edits typically take 24 to 48 hours. Landing pages take one to two weeks.' },
  { q: 'Do you offer monthly plans?', a: 'Yes. A monthly retainer gives you a set number of deliverables and priority support. You can pause or cancel anytime.' },
];
