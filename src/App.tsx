import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RanasProvider } from './context/RanasContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { BrandIntro } from './components/common/BrandIntro';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { PageTransition, isReducedMotion } from './components/motion/MotionPrimitives';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { AccommodationDetailPage } from './pages/AccommodationDetailPage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { GalleryPage } from './pages/GalleryPage';
import { AttractionsPage } from './pages/AttractionsPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { TravelGuidePage } from './pages/TravelGuidePage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ContactPage } from './pages/ContactPage';
import { BookingPage } from './pages/BookingPage';
import { NotFoundPage, PrivacyPolicyPage, TermsPage } from './pages/LegalPages';
import { AdminPage } from './pages/AdminPage';

gsap.registerPlugin(ScrollTrigger);

function ScrollManager() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (isReducedMotion() || isAdmin || typeof window === 'undefined') return;

    const isDesktopPointer =
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(pointer: coarse)').matches;
    if (!isDesktopPointer) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    (window as unknown as { __ranasLenis?: Lenis }).__ranasLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      delete (window as unknown as { __ranasLenis?: Lenis }).__ranasLenis;
      lenis.destroy();
    };
  }, [isAdmin]);

  return null;
}

function AppShell() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Routes>
        <Route path="/admin/*" element={<AdminPage />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E7]">
      <BrandIntro />
      <Navbar />
      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={location.pathname}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/properties" element={<PropertiesPage />} />
              <Route path="/properties/:propertySlug" element={<PropertyDetailPage />} />
              <Route
                path="/properties/:propertySlug/accommodation/:unitSlug"
                element={<AccommodationDetailPage />}
              />
              <Route path="/facilities" element={<FacilitiesPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/nearby-attractions" element={<AttractionsPage />} />
              <Route path="/reviews" element={<ReviewsPage />} />
              <Route path="/travel-guide" element={<TravelGuidePage />} />
              <Route path="/travel-guide/:articleSlug" element={<ArticleDetailPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </PageTransition>
        </AnimatePresence>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

export default function App() {
  return (
    <RanasProvider>
      <BrowserRouter>
        <ScrollManager />
        <AppShell />
      </BrowserRouter>
    </RanasProvider>
  );
}
