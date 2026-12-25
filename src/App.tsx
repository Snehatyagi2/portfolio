import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { Sidebar } from './components/Sidebar';
import { CloneTerminal } from './components/CloneTerminal';
import { DeckOverlay } from './components/DeckOverlay';
import { LightboxModal, ResumeModal } from './components/LightboxAndResume';
import { HomePage } from './pages/HomePage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { LabsPage } from './pages/LabsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AppShell: React.FC = () => {
  const { cloneOpen } = usePortfolio();

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <ScrollToTop />
      <Sidebar />
      <main className="lg:pl-[252px]">
        {cloneOpen && <CloneTerminal mode="overlay" />}
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/case-study/:slug" element={<CaseStudyPage />} />
          <Route path="/labs" element={<LabsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <DeckOverlay />
      <LightboxModal />
      <ResumeModal />
    </div>
  );
};

export function App() {
  return (
    <PortfolioProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </PortfolioProvider>
  );
}

export default App;
