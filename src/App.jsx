import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import XpWelcomeScreen from './components/xp/XpWelcomeScreen';
import BsodErrorScreen from './components/xp/BsodErrorScreen';
import AppErrorBoundary from './components/xp/AppErrorBoundary';
import CategoryExplorerPage from './components/xp/CategoryExplorerPage';
import { SiteSettingsProvider, useSiteSettings } from './context/SiteSettingsContext';
import Home from './pages/Home';
import Blog from './pages/Blog';
import Streetwear from './pages/Streetwear';
import Business from './pages/Business';
import GraphicDesign from './pages/GraphicDesign';

import AboutPage from './pages/AboutPage';
import DynamicBlogArticle from './pages/blog/DynamicBlogArticle';
import DigitalMarketing from './pages/DigitalMarketing';
import UiUx from './pages/UiUx';
import ContactPage from './pages/ContactPage';
import X9k2m7p4q1s8 from './pages/x9k2m7p4q1s8';
import AdminPanel from './pages/AdminPanel';
import ProjectDetail from './pages/ProjectDetail';
import useTrafficTracker from './hooks/useTrafficTracker';

// Wrapper to allow Navbar to check location if needed
const AppContent = () => {
  const location = useLocation();
  const { settings } = useSiteSettings();
  
  // Track page views for analytics
  useTrafficTracker();
  
  // Hide navbar on admin panel (/z8admin or /admin)
  const isAdminRoute =
    location.pathname.startsWith('/z8admin') || location.pathname.startsWith('/admin');

  const [hasEntered, setHasEntered] = useState(() => {
    if (typeof window === 'undefined') return true;
    return sessionStorage.getItem('winxp_os_entered') === '1';
  });

  const welcomeEnabled = settings?.welcomeScreen?.enabled !== false;

  const handleVisitorEnter = () => {
    sessionStorage.setItem('winxp_os_entered', '1');
    setHasEntered(true);
  };

  return (
    <div className={`${isAdminRoute ? 'bg-[#6375D6] dark:bg-[#0D1B35] text-ink' : 'aero-desktop text-ink'} min-h-screen flex flex-col`}>
      {!isAdminRoute && welcomeEnabled && !hasEntered && (
        <XpWelcomeScreen mode="visitor" onEnter={handleVisitorEnter} />
      )}
      {!isAdminRoute && <Navbar />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blog" element={<Blog />} />
          {/* All blog articles render in the Microsoft Word XP Document Reader */}
          <Route path="/blog/:slug" element={<DynamicBlogArticle />} />
          <Route path="/portfolio/:id" element={<ProjectDetail />} />
          <Route path="/streetwear" element={<Streetwear />} />
          <Route path="/business" element={<Business />} />
          <Route path="/graphic-design" element={<GraphicDesign />} />
          <Route path="/digital-marketing" element={<DigitalMarketing />} />
          <Route path="/ui-ux" element={<UiUx />} />
          {/* Dynamic Category Route for custom CMS categories */}
          <Route
            path="/category/:slug"
            element={
              <CategoryExplorerPage
                categorySlug=""
                windowTitle="Portfolio Explorer - Category Archive"
                folderPath="C:\Portfolio\Portfolio\Category"
                badgeLabel="Portfolio Category"
                heading="Portfolio Archive"
                description="Selected projects and case studies filtered by category."
              />
            }
          />
          {/* Hidden Easter Egg Route - Not indexed by Google */}
          <Route path="/x9k2m7p4q1s8" element={<X9k2m7p4q1s8 />} />
          {/* Admin Panel Routes (Windows XP Login -> Neon Postgres CMS) */}
          <Route path="/z8admin" element={<AdminPanel />} />
          <Route path="/admin" element={<AdminPanel />} />
          {/* Classic Windows BSOD 404 Error Route */}
          <Route path="*" element={<BsodErrorScreen code="404 : 016F : PAGE_NOT_FOUND" message="The page or portfolio module you requested does not exist on MyPortfolio_OS." />} />
        </Routes>
      </div>
      {!isAdminRoute && <Footer />}
    </div>
  );
};

function App() {
  return (
    <AppErrorBoundary>
      <SiteSettingsProvider>
        <Router>
          <AppContent />
        </Router>
      </SiteSettingsProvider>
    </AppErrorBoundary>
  );
}

export default App;
