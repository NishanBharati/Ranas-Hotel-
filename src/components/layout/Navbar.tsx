import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import { trackEvent } from '../../services/seo';

export const Navbar: React.FC = () => {
  const { publishedProperties, language, setLanguage, t } = useRanas();
  const location = useLocation();
  const isHome = location.pathname === '/';

  const [scrolled, setScrolled] = useState(false);
  const [heroPinnedActive, setHeroPinnedActive] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'properties' | 'experiences' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHome) {
      setHeroPinnedActive(false);
      return;
    }
    const onHeroState = (e: Event) => {
      const custom = e as CustomEvent<{ active?: boolean }>;
      setHeroPinnedActive(Boolean(custom.detail?.active));
    };
    window.addEventListener('ranas:hero-state', onHeroState);
    return () => window.removeEventListener('ranas:hero-state', onHeroState);
  }, [isHome]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const isTransparent = isHome && !mobileOpen && (heroPinnedActive || !scrolled);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:bg-[#20382F] focus:text-[#F5F0E7] focus:px-4 focus:py-2 focus:text-xs focus:tracking-widest focus:uppercase"
      >
        {t.nav.skipToContent}
      </a>

      <header
        ref={navRef}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-out ${
          isTransparent
            ? 'bg-transparent text-[#F5F0E7] border-b border-[#F5F0E7]/15'
            : 'bg-[#F5F0E7]/97 backdrop-blur-md text-[#1C1C1C] border-b border-[#DED6C6]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 h-[68px] sm:h-[72px] md:h-20 flex items-center justify-between gap-3 sm:gap-5 xl:gap-8">
          {/* Zone 1: Quiet single-line architectural wordmark */}
          <Link
            to="/"
            className="font-serif text-[17px] sm:text-[21px] md:text-[23px] tracking-[0.14em] sm:tracking-[0.2em] xl:tracking-[0.22em] font-medium whitespace-nowrap shrink-0"
          >
            RANAS STAY
          </Link>

          {/* Zone 2: Disciplined single-line editorial navigation */}
          <nav
            className="hidden lg:flex items-center lg:gap-5 xl:gap-8 text-[11px] tracking-[0.14em] xl:tracking-[0.16em] uppercase"
            aria-label="Primary navigation"
          >
            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('properties')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                aria-expanded={openDropdown === 'properties'}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenDropdown(openDropdown === 'properties' ? null : 'properties')
                }
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:text-[#C9A978] transition-colors cursor-pointer py-2"
              >
                <span>{t.nav.properties}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-300 ${
                    openDropdown === 'properties' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {openDropdown === 'properties' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    role="menu"
                    className="absolute left-0 top-full pt-3 w-80"
                  >
                    <div className="bg-[#FAF7F2] text-[#1C1C1C] border border-[#DED6C6] py-3">
                      <Link
                        to="/properties"
                        role="menuitem"
                        className="block px-6 py-2.5 text-[10px] tracking-[0.2em] uppercase text-[#5C5850] hover:text-[#20382F] border-b border-[#DED6C6]/70"
                      >
                        {t.nav.allProperties}
                      </Link>
                      {publishedProperties.map((prop, idx) => (
                        <Link
                          key={prop.id}
                          to={`/properties/${prop.slug}`}
                          role="menuitem"
                          className="group block px-6 py-3.5 hover:bg-[#F5F0E7] transition-colors"
                        >
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="font-serif text-lg tracking-wide text-[#1C1C1C] group-hover:text-[#A15E45] transition-colors normal-case">
                              {prop.displayName}
                            </span>
                            <span className="text-[10px] tabular-nums text-[#B18B55]">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#5C5850] normal-case tracking-normal mt-0.5 line-clamp-1">
                            {prop.conceptLabel[language]}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div
              className="relative"
              onMouseEnter={() => setOpenDropdown('experiences')}
              onMouseLeave={() => setOpenDropdown(null)}
            >
              <button
                type="button"
                aria-expanded={openDropdown === 'experiences'}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenDropdown(openDropdown === 'experiences' ? null : 'experiences')
                }
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:text-[#C9A978] transition-colors cursor-pointer py-2"
              >
                <span>{t.nav.experiences}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-300 ${
                    openDropdown === 'experiences' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence>
                {openDropdown === 'experiences' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    role="menu"
                    className="absolute left-0 top-full pt-3 w-56"
                  >
                    <div className="bg-[#FAF7F2] text-[#1C1C1C] border border-[#DED6C6] py-2">
                      <Link
                        to="/facilities"
                        role="menuitem"
                        className="block px-6 py-2.5 text-[11px] tracking-[0.14em] uppercase hover:bg-[#F5F0E7] hover:text-[#20382F]"
                      >
                        {t.nav.facilities}
                      </Link>
                      <Link
                        to="/nearby-attractions"
                        role="menuitem"
                        className="block px-6 py-2.5 text-[11px] tracking-[0.14em] uppercase hover:bg-[#F5F0E7] hover:text-[#20382F]"
                      >
                        {t.nav.nearbyAttractions}
                      </Link>
                      <Link
                        to="/reviews"
                        role="menuitem"
                        className="block px-6 py-2.5 text-[11px] tracking-[0.14em] uppercase hover:bg-[#F5F0E7] hover:text-[#20382F]"
                      >
                        {t.nav.reviews}
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/gallery"
              data-active={location.pathname === '/gallery'}
              className="nav-link-underline whitespace-nowrap shrink-0 hover:text-[#C9A978] transition-colors"
            >
              {t.nav.gallery}
            </Link>

            <Link
              to="/travel-guide"
              data-active={location.pathname.startsWith('/travel-guide')}
              className="nav-link-underline whitespace-nowrap shrink-0 hover:text-[#C9A978] transition-colors"
            >
              {t.nav.travelGuide}
            </Link>

            <Link
              to="/contact"
              data-active={location.pathname === '/contact'}
              className="nav-link-underline whitespace-nowrap shrink-0 hover:text-[#C9A978] transition-colors"
            >
              {t.nav.contact}
            </Link>
          </nav>

          {/* Zone 3: Language toggle + singular crisp Reserve CTA */}
          <div className="flex items-center gap-2 sm:gap-4 xl:gap-6 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
              aria-label="Switch language between English and Nepali"
              className="text-[10px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] hover:text-[#C9A978] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px] px-1.5 inline-flex items-center"
            >
              <span className={language === 'en' ? 'border-b border-current pb-0.5' : 'opacity-55'}>
                EN
              </span>
              <span className="mx-1 sm:mx-1.5 opacity-30">/</span>
              <span className={language === 'ne' ? 'border-b border-current pb-0.5' : 'opacity-55'}>
                <span className="sm:hidden">ने</span>
                <span className="hidden sm:inline">नेपाली</span>
              </span>
            </button>

            <Link
              to="/booking"
              onClick={() => trackEvent('book_now_click', { location: 'header' })}
              className={`hidden sm:inline-flex items-center lg:px-4 xl:px-6 px-5 py-2.5 text-[11px] tracking-[0.16em] xl:tracking-[0.18em] uppercase border transition-colors duration-300 whitespace-nowrap shrink-0 min-h-[40px] ${
                isTransparent
                  ? 'border-[#F5F0E7]/65 text-[#F5F0E7] hover:bg-[#F5F0E7] hover:text-[#152620]'
                  : 'border-[#20382F] bg-[#20382F] text-[#F5F0E7] hover:bg-transparent hover:text-[#20382F]'
              }`}
            >
              {t.nav.bookNow}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
              aria-expanded={mobileOpen}
              className="lg:hidden min-w-[44px] min-h-[44px] -mr-2 inline-flex items-center justify-center cursor-pointer"
            >
              {mobileOpen ? <X className="w-6 h-6 stroke-[1.4]" /> : <Menu className="w-6 h-6 stroke-[1.4]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen Animated Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 bg-[#152620] text-[#F5F0E7] pt-24 pb-[max(2.5rem,env(safe-area-inset-bottom))] px-5 sm:px-8 overflow-y-auto flex flex-col justify-between"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="space-y-7">
              <div className="border-b border-[#F5F0E7]/12 pb-5">
                <Link to="/" className="block font-serif text-3xl sm:text-4xl font-normal py-1.5">
                  {t.nav.home}
                </Link>
              </div>

              <div className="border-b border-[#F5F0E7]/12 pb-5 space-y-2">
                <p className="text-[10px] tracking-[0.24em] uppercase text-[#C9A978]">
                  {t.nav.properties}
                </p>
                <Link to="/properties" className="block font-serif text-2xl py-1">
                  {t.nav.allProperties}
                </Link>
                {publishedProperties.map((prop) => (
                  <Link
                    key={prop.id}
                    to={`/properties/${prop.slug}`}
                    className="block font-serif text-xl text-[#F5F0E7]/85 py-1"
                  >
                    {prop.displayName}
                  </Link>
                ))}
              </div>

              <div className="border-b border-[#F5F0E7]/12 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xl font-serif">
                <Link to="/facilities" className="py-1">{t.nav.facilities}</Link>
                <Link to="/nearby-attractions" className="py-1">{t.nav.nearbyAttractions}</Link>
                <Link to="/reviews" className="py-1">{t.nav.reviews}</Link>
                <Link to="/gallery" className="py-1">{t.nav.gallery}</Link>
                <Link to="/travel-guide" className="py-1">{t.nav.travelGuide}</Link>
                <Link to="/contact" className="py-1">{t.nav.contact}</Link>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link
                  to="/admin"
                  className="inline-flex items-center min-h-[44px] text-[11px] tracking-[0.2em] uppercase text-[#C9A978]"
                >
                  {t.nav.admin}
                </Link>
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
                  className="min-h-[44px] text-[11px] tracking-[0.16em] uppercase text-[#F5F0E7]/85 underline underline-offset-4 cursor-pointer"
                >
                  {language === 'en' ? 'नेपालीमा हेर्नुहोस्' : 'View in English'}
                </button>
              </div>
            </div>

            <div className="pt-8">
              <Link
                to="/booking"
                className="flex items-center justify-center w-full min-h-[48px] bg-[#F5F0E7] text-[#152620] py-4 text-[11px] tracking-[0.22em] uppercase"
              >
                {t.nav.bookNow}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
