import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Footer, Header, RouteEffects } from '@/components/Shell';
import { TheatreProvider } from '@/components/Theatre';
import { Voyage } from '@/components/Voyage';
import { FilmBox } from '@/components/FilmBox';
import { Opening } from '@/components/Opening';
import { Home } from '@/pages/Home';
import { AiAds, MetaAds } from '@/pages/Ads';
import { Library } from '@/pages/Library';
import { ServicePage } from '@/pages/Service';
import { Careers, NotFound, Privacy, Terms } from '@/pages/Simple';

const Admin = lazy(() => import('@/pages/AdminPage').then((m) => ({ default: m.AdminPage })));

export function App() {
  if (useLocation().pathname.startsWith('/admin')) return <Suspense fallback={null}><Admin /></Suspense>;
  return (
    <TheatreProvider>
      <FilmBox>
      <Opening />
      <Voyage />
      <RouteEffects />
      <a className="skip" href="#content">Skip to content</a>
      <Header />
      <div id="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services/video-editing" element={<Library />} />
          <Route path="/services/ai-ads" element={<AiAds />} />
          <Route path="/services/meta-ads" element={<MetaAds />} />
          <Route path="/services/:slug" element={<ServicePage />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </FilmBox>
    </TheatreProvider>
  );
}
