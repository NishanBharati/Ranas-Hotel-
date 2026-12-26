import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef } from 'react';
import {
  BrowserRouter,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import { RanasProvider } from './context/RanasContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { BrandIntro } from './components/common/BrandIntro';
import { WhatsAppButton } from './components/common/WhatsAppButton';
import { PageTransition, isReducedMotion } from './components/motion/MotionPrimitives';
import { ScrollTrigger, gsap } from './components/motion/motionSystem';
import { jumpTo } from './utils/scroll';
import { HomePage } from './pages/HomePage';

const loaders = {
  properties: () => import('./pages/PropertiesPage'),
  property: () => import('./pages/PropertyDetailPage'),
  accommodation: () => import('./pages/AccommodationDetailPage'),
  facilities: () => import('./pages/FacilitiesPage'),
  gallery: () => import('./pages/GalleryPage'),
  attractions: () => import('./pages/AttractionsPage'),
  reviews: () => import('./pages/ReviewsPage'),
  guide: () => import('./pages/TravelGuidePage'),
  article: () => import('./pages/ArticleDetailPage'),
  contact: () => import('./pages/ContactPage'),
  booking: () => import('./pages/BookingPage'),
  legal: () => import('./pages/LegalPages'),
};

const PropertiesPage = lazy(() => loaders.properties().then((m) => ({ default: m.PropertiesPage })));
const PropertyDetailPage = lazy(() =>
  loaders.property().then((m) => ({ default: m.PropertyDetailPage }))
);
const AccommodationDetailPage = lazy(() =>
  loaders.accommodation().then((m) => ({ default: m.AccommodationDetailPage }))
);
const FacilitiesPage = lazy(() => loaders.facilities().then((m) => ({ default: m.FacilitiesPage })));
const GalleryPage = lazy(() => loaders.gallery().then((m) => ({ default: m.GalleryPage })));
const AttractionsPage = lazy(() =>
  loaders.attractions().then((m) => ({ default: m.AttractionsPage }))
);
const ReviewsPage = lazy(() => loaders.reviews().then((m) => ({ default: m.ReviewsPage })));
const TravelGuidePage = lazy(() => loaders.guide().then((m) => ({ default: m.TravelGuidePage })));
const ArticleDetailPage = lazy(() =>
  loaders.article().then((m) => ({ default: m.ArticleDetailPage }))
);
const ContactPage = lazy(() => loaders.contact().then((m) => ({ default: m.ContactPage })));
const BookingPage = lazy(() => loaders.booking().then((m) => ({ default: m.BookingPage })));
const NotFoundPage = lazy(() => loaders.legal().then((m) => ({ default: m.NotFoundPage })));
const PrivacyPolicyPage = lazy(() =>
  loaders.legal().then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() => loaders.legal().then((m) => ({ default: m.TermsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));

const SCROLL_KEY = 'ranas_stay_scroll_v1';
/** Where each history entry was scrolled to, so Back and Forward return to the same place. */
const savedScroll = new Map<string, number>(readSavedScroll());

/** Kept across a refresh or a return from another site, but not for a fresh visit to the same URL. */
function readSavedScroll(): [string, number][] {
  const [nav] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
  if (nav?.type !== 'reload' && nav?.type !== 'back_forward') return [];
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || '[]');
  } catch {
    return [];
  }
}
/** Entry whose position is being recorded; null while one page is being swapped for another */
let recordingKey: string | null = null;

function ScrollManager() {
  const { pathname, key } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    // Fetch the other pages once this one has settled, so navigation never waits on them
    const timer = window.setTimeout(() => {
      Object.values(loaders).forEach((load) => load().catch(() => {}));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const save = () => recordingKey && savedScroll.set(recordingKey, window.scrollY);
    const persist = () => {
      try {
        sessionStorage.setItem(SCROLL_KEY, JSON.stringify([...savedScroll]));
      } catch {
        // Storage unavailable: a refresh starts at the top
      }
    };
    window.addEventListener('scroll', save, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      window.removeEventListener('scroll', save);
      window.removeEventListener('pagehide', persist);
    };
  }, []);

  // A new pathname pauses recording until RestoreScroll has placed the new page
  const lastPathname = useRef(pathname);
  useLayoutEffect(() => {
    if (lastPathname.current !== pathname) recordingKey = null;
    else if (recordingKey) recordingKey = key;
    lastPathname.current = pathname;
  }, [pathname, key]);

  // Re-measure triggers whenever page height changes (route, filter, language, fonts, maps).
  // `true` waits for scrolling to stop, so it can never interrupt a flick on a phone.
  useEffect(() => {
    let timer = 0;
    const observer = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(true), 150);
    });
    observer.observe(document.body);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  // Lenis smooths mouse wheels only. Touch devices keep native scrolling; ScrollTrigger runs on both.
  useEffect(() => {
    if (isReducedMotion() || isAdmin) return;

    const isDesktopPointer =
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(pointer: coarse)').matches;
    if (!isDesktopPointer) return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    window.__ranasLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      delete window.__ranasLenis;
      lenis.destroy();
    };
  }, [isAdmin]);

  return null;
}

/**
 * Positions the incoming page. Rendered after <Routes> inside the same Suspense boundary, so it runs
 * once the page is mounted; the outgoing page fades out exactly where the visitor left it.
 */
function RestoreScroll() {
  const { key } = useLocation();
  const type = useNavigationType();
  const target = type === 'POP' ? (savedScroll.get(key) ?? 0) : 0;

  useLayoutEffect(() => {
    jumpTo(target);
  }, []);
  useEffect(() => {
    // Pinned sections add their height on refresh; repeat the jump now that they have
    ScrollTrigger.refresh();
    jumpTo(target);
    recordingKey = key;
  }, []);
  return null;
}

function AppShell() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <Suspense fallback={<div className="min-h-svh" />}>
        <Routes>
          <Route path="/admin/*" element={<AdminPage />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E7]">
      <BrandIntro />
      <Navbar />
      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <PageTransition key={location.pathname}>
            <Suspense fallback={<div className="min-h-svh" />}>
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
              <RestoreScroll />
            </Suspense>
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
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <ScrollManager />
          <AppShell />
        </BrowserRouter>
      </MotionConfig>
    </RanasProvider>
  );
}
