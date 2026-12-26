import React, { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ClaritySection from './components/ClaritySection';
import ProductTour from './components/ProductTour';
import AboutSection, { PrinciplesSection } from './components/AboutSection';
import ServicesSection from './components/ServicesSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import ProductsPage from './components/ProductsPage';
import NotFoundPage from './components/NotFoundPage';
import CookieBanner from './components/CookieBanner';
import useAnalytics from './hooks/useAnalytics';
import usePointerLight from './hooks/usePointerLight';
import './clay.css';
import './motion.css';

/* Client-side routes don't scroll to #anchors by themselves. */
const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    // The products page reads the hash as "which product is selected".
    if (pathname === '/products') {
      if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key]);

  return null;
};

const Home = () => (
  <main id="main">
    <HeroSection />
    <ClaritySection />
    <ProductTour />
    <AboutSection />
    <ServicesSection />
    <PrinciplesSection />
    <ContactSection />
  </main>
);

const App = () => {
  usePointerLight();
  useAnalytics();

  return (
    <div className="site">
      <a className="skip-link" href="#main">Skip to Content</a>
      <ScrollManager />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <Footer />
      <CookieBanner />
    </div>
  );
};

export default App;
