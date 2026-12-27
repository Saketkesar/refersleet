import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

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

export const App: React.FC = () => {
  return (
    <DataProvider>
      <Router basename="/refersleet">
        <HashRedirect />
        <div className="flex flex-col min-h-screen bg-[#FFFFFF] text-[#191716] dark:bg-stone-950 dark:text-stone-100 font-sans selection:bg-orange-100 selection:text-orange-900 transition-colors">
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
              <Route path="*" element={<HomePage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </DataProvider>
  );
};
export default App;
