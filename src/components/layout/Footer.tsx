import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRanas } from '../../context/RanasContext';
import { isReducedMotion } from '../motion/MotionPrimitives';
import { toSafeExternalUrl } from '../../utils/url';

gsap.registerPlugin(ScrollTrigger);

export const Footer: React.FC = () => {
  const { data, publishedProperties, language, setLanguage, t } = useRanas();
  const { generalContact, socialLinks } = data.settings;
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (isReducedMotion() || !footerEl || footerEl.getClientRects().length === 0) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      const cols = footerEl.querySelectorAll('.footer-col-reveal');
      if (cols.length > 0) {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: footerEl,
            start: 'top 90%',
            once: true,
          },
        });
        tl.fromTo(
          cols,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }
    }, footerRef);

    mm.add('(min-width: 768px)', () => {
      const wordmarkEl = wordmarkRef.current;
      if (!wordmarkEl || wordmarkEl.getClientRects().length === 0) return;
      const wCtx = gsap.context(() => {
        gsap.fromTo(
          wordmarkEl,
          { yPercent: 24, opacity: 0.4 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: wordmarkEl,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 0.5,
            },
          }
        );
      }, footerRef);
      return () => wCtx.revert();
    });

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const safeSocials = {
    facebook: toSafeExternalUrl(socialLinks.facebook),
    instagram: toSafeExternalUrl(socialLinks.instagram),
    tiktok: toSafeExternalUrl(socialLinks.tiktok),
    youtube: toSafeExternalUrl(socialLinks.youtube),
  };
  const hasAnySocial = Boolean(
    safeSocials.facebook || safeSocials.instagram || safeSocials.tiktok || safeSocials.youtube
  );

  return (
    <footer ref={footerRef} className="bg-[#152620] text-[#F5F0E7] pt-20 sm:pt-24 pb-[max(2.5rem,env(safe-area-inset-bottom))] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-[#F5F0E7]/12">
          <div className="footer-col-reveal lg:col-span-4 space-y-5">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#C9A978]">
              {data.settings.tagline[language]}
            </p>
            <p className="text-sm text-[#F5F0E7]/70 max-w-sm leading-[1.75]">
              {data.settings.generalContact.addressDisplay[language]}
            </p>
            <div className="pt-2 flex items-center gap-3 text-[11px] tracking-[0.16em] uppercase">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`cursor-pointer pb-0.5 border-b ${
                  language === 'en' ? 'text-[#F5F0E7] border-current' : 'text-[#F5F0E7]/50 border-transparent hover:text-[#F5F0E7]'
                }`}
              >
                English
              </button>
              <span className="text-[#F5F0E7]/25">/</span>
              <button
                type="button"
                onClick={() => setLanguage('ne')}
                className={`cursor-pointer pb-0.5 border-b ${
                  language === 'ne' ? 'text-[#F5F0E7] border-current' : 'text-[#F5F0E7]/50 border-transparent hover:text-[#F5F0E7]'
                }`}
              >
                नेपाली
              </button>
            </div>
          </div>

          <div className="footer-col-reveal lg:col-span-3 space-y-4">
            <h3 className="text-[10px] tracking-[0.24em] uppercase text-[#C9A978]">
              {t.footer.properties}
            </h3>
            <ul className="space-y-3 text-sm text-[#F5F0E7]/80">
              {publishedProperties.map((prop) => (
                <li key={prop.id}>
                  <Link
                    to={`/properties/${prop.slug}`}
                    className="hover:text-[#F5F0E7] transition-colors"
                  >
                    {prop.displayName}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/properties" className="hover:text-[#F5F0E7] transition-colors text-[#F5F0E7]/55">
                  {t.nav.allProperties}
                </Link>
              </li>
              <li>
                <Link to="/booking" className="hover:text-[#C9A978] transition-colors">
                  {t.nav.bookNow}
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col-reveal lg:col-span-2 space-y-4">
            <h3 className="text-[10px] tracking-[0.24em] uppercase text-[#C9A978]">
              {t.footer.explore}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F5F0E7]/80">
              <li><Link to="/facilities" className="hover:text-[#F5F0E7]">{t.nav.facilities}</Link></li>
              <li><Link to="/gallery" className="hover:text-[#F5F0E7]">{t.nav.gallery}</Link></li>
              <li><Link to="/nearby-attractions" className="hover:text-[#F5F0E7]">{t.nav.nearbyAttractions}</Link></li>
              <li><Link to="/reviews" className="hover:text-[#F5F0E7]">{t.nav.reviews}</Link></li>
              <li><Link to="/travel-guide" className="hover:text-[#F5F0E7]">{t.nav.travelGuide}</Link></li>
              <li><Link to="/contact" className="hover:text-[#F5F0E7]">{t.nav.contact}</Link></li>
              <li><Link to="/admin" className="text-[#C9A978] hover:underline">{t.nav.admin}</Link></li>
            </ul>
          </div>

          <div className="footer-col-reveal lg:col-span-3 space-y-4">
            <h3 className="text-[10px] tracking-[0.24em] uppercase text-[#C9A978]">
              {t.footer.contact}
            </h3>
            <div className="space-y-2 text-sm text-[#F5F0E7]/75">
              <p>
                {generalContact.phone ? (
                  <a href={`tel:${generalContact.phone}`} className="hover:text-[#F5F0E7]">
                    {generalContact.phone}
                  </a>
                ) : (
                  <span className="text-[#F5F0E7]/45">Phone — {t.footer.notConfigured}</span>
                )}
              </p>
              <p>
                {generalContact.email ? (
                  <a href={`mailto:${generalContact.email}`} className="hover:text-[#F5F0E7]">
                    {generalContact.email}
                  </a>
                ) : (
                  <span className="text-[#F5F0E7]/45">Email — {t.footer.notConfigured}</span>
                )}
              </p>
            </div>

            <div className="pt-2">
              {hasAnySocial ? (
                <div className="flex flex-wrap gap-5 text-[11px] uppercase tracking-[0.14em]">
                  {safeSocials.facebook && (
                    <a href={safeSocials.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A978]">
                      Facebook
                    </a>
                  )}
                  {safeSocials.instagram && (
                    <a href={safeSocials.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A978]">
                      Instagram
                    </a>
                  )}
                  {safeSocials.tiktok && (
                    <a href={safeSocials.tiktok} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A978]">
                      TikTok
                    </a>
                  )}
                  {safeSocials.youtube && (
                    <a href={safeSocials.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-[#C9A978]">
                      YouTube
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[#F5F0E7]/45">
                  Facebook · Instagram · TikTok · YouTube ({t.footer.notConfigured})
                </p>
              )}
            </div>

            <div className="pt-2 text-xs text-[#F5F0E7]/50">
              Airbnb · Booking.com · Agoda
            </div>
          </div>
        </div>

        {/* Scroll-revealed architectural colophon wordmark */}
        <div className="py-8 sm:py-10 md:py-14 border-b border-[#F5F0E7]/12 overflow-hidden">
          <div ref={wordmarkRef} className="will-change-transform">
            <Link
              to="/"
              className="block font-serif text-[clamp(2.15rem,11.5vw,10.5rem)] leading-[0.88] tracking-[0.06em] text-[#F5F0E7]/90 hover:text-[#C9A978] transition-colors whitespace-nowrap select-none text-center"
            >
              {data.settings.brandName}
            </Link>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-[11px] text-[#F5F0E7]/50">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span>© {new Date().getFullYear()} RANAS STAY. {t.footer.rights}</span>
            <Link to="/privacy-policy" className="hover:text-[#F5F0E7]">{t.footer.privacy}</Link>
            <Link to="/terms" className="hover:text-[#F5F0E7]">{t.footer.terms}</Link>
          </div>
          {data.settings.demoNoticeEnabled && (
            <p className="text-[#F5F0E7]/45 max-w-md md:text-right">{t.footer.demoNote}</p>
          )}
        </div>
      </div>
    </footer>
  );
};
