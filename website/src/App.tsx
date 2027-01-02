import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

import { metaFor, urlFor } from './lib/seo';

// Pages
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { ReferralDetailPage } from './pages/ReferralDetailPage';
import { CategoryDetailPage } from './pages/CategoryDetailPage';
import { RedirectSimulatorPage } from './pages/RedirectSimulatorPage';
import { SubmitPage } from './pages/SubmitPage';
import { ContributorDetailPage } from './pages/ContributorDetailPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AboutPage, DisclosurePage, FAQPage } from './pages/InfoPages';
import { ApiDocsPage } from './pages/ApiDocsPage';
import { GuidesPage } from './pages/GuidesPage';
import { ComparePage } from './pages/ComparePage';
import { PayoutPage } from './pages/PayoutPage';

const HashRedirect: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.startsWith('#/')) {
      const target = hash.slice(1);
      navigate(target, { replace: true });
    }
  }, [navigate]);

  return null;
};

const PageHead: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const meta = metaFor(pathname);
    document.title = meta.title;
    const set = (selector: string, attr: string, value: string) => document.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', 'content', meta.description);
    set('meta[name="robots"]', 'content', meta.index ? 'index, follow, max-image-preview:large' : 'noindex, follow');
    set('link[rel="canonical"]', 'href', urlFor(meta.path));
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const NotFound: React.FC = () => (
  <div className="max-w-xl mx-auto px-4 py-24">
    <h1 className="text-3xl font-bold">Page not found</h1>
    <p className="mt-2 text-soft">The address may be old or mistyped. <Link to="/explore/" className="text-brand underline">See all programs</Link>.</p>
  </div>
);

export const AppShell: React.FC = () => {
  return (
    <DataProvider>
        <HashRedirect />
        <PageHead />
        <div className="flex flex-col min-h-screen bg-page text-ink font-sans selection:bg-brand-tint selection:text-ink ">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/referrals/:slug" element={<ReferralDetailPage />} />
              <Route path="/category/:slug" element={<CategoryDetailPage />} />
              <Route path="/payout/:type" element={<PayoutPage />} />
              <Route path="/guides" element={<GuidesPage />} />
              <Route path="/guides/:slug" element={<GuidesPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/compare/:pair" element={<ComparePage />} />
              <Route path="/r/:slug" element={<RedirectSimulatorPage />} />
              <Route path="/submit" element={<SubmitPage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/contributors" element={<LeaderboardPage />} />
              <Route path="/contributors/:username" element={<ContributorDetailPage />} />
              <Route path="/api-docs" element={<ApiDocsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/disclosure" element={<DisclosurePage />} />
              <Route path="/faq" element={<FAQPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
          <Footer />
        </div>
    </DataProvider>
  );
};

export const App: React.FC = () => (
  <Router basename="/refersleet">
    <AppShell />
  </Router>
);
export default App;
