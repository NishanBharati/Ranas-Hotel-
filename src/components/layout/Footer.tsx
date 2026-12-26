import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useRanas } from '../../context/RanasContext';
import { EditorialTextReveal } from '../motion/MotionPrimitives';
import { gsap, withMotionTier } from '../motion/motionSystem';
import { toSafeExternalUrl } from '../../utils/url';

export const Footer: React.FC = () => {
  const { data, publishedProperties, language, setLanguage, t } = useRanas();
  const { generalContact, socialLinks } = data.settings;
  const wordmarkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wordmark = wordmarkRef.current;
    if (!wordmark) return;
    return withMotionTier((tier) => {
      gsap.from(wordmark, {
        yPercent: 60,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: wordmark.parentElement,
          start: 'top bottom',
          end: 'bottom bottom',
          scrub: tier.scrub,
        },
      });
    }, wordmark);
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
    <footer className="bg-[#152620] text-[#F5F0E7] pt-16 sm:pt-24 pb-[max(2.5rem,env(safe-area-inset-bottom))] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <EditorialTextReveal className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 md:gap-12 pb-12 md:pb-16 border-b border-[#F5F0E7]/12">
          <div data-reveal className="max-md:col-span-2 lg:col-span-4 space-y-5">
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
                className={`tap-area cursor-pointer pb-0.5 border-b ${
                  language === 'en' ? 'text-[#F5F0E7] border-current' : 'text-[#F5F0E7]/50 border-transparent hover:text-[#F5F0E7]'
                }`}
              >
                English
              </button>
              <span className="text-[#F5F0E7]/25">/</span>
              <button
                type="button"
                onClick={() => setLanguage('ne')}
                className={`tap-area cursor-pointer pb-0.5 border-b ${
                  language === 'ne' ? 'text-[#F5F0E7] border-current' : 'text-[#F5F0E7]/50 border-transparent hover:text-[#F5F0E7]'
                }`}
              >
                नेपाली
              </button>
            </div>
          </div>

          <div data-reveal className="lg:col-span-3 space-y-2 md:space-y-4">
            <h3 className="text-[10px] tracking-[0.24em] uppercase text-[#C9A978]">
              {t.footer.properties}
            </h3>
            <ul className="pointer-coarse:[&_a]:inline-block pointer-coarse:[&_a]:py-3 pointer-fine:space-y-3 text-sm text-[#F5F0E7]/80">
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

          <div data-reveal className="lg:col-span-2 space-y-2 md:space-y-4">
            <h3 className="text-[10px] tracking-[0.24em] uppercase text-[#C9A978]">
              {t.footer.explore}
            </h3>
            <ul className="pointer-coarse:[&_a]:inline-block pointer-coarse:[&_a]:py-3 pointer-fine:space-y-2.5 text-sm text-[#F5F0E7]/80">
              <li><Link to="/facilities" className="hover:text-[#F5F0E7]">{t.nav.facilities}</Link></li>
              <li><Link to="/gallery" className="hover:text-[#F5F0E7]">{t.nav.gallery}</Link></li>
              <li><Link to="/nearby-attractions" className="hover:text-[#F5F0E7]">{t.nav.nearbyAttractions}</Link></li>
              <li><Link to="/reviews" className="hover:text-[#F5F0E7]">{t.nav.reviews}</Link></li>
              <li><Link to="/travel-guide" className="hover:text-[#F5F0E7]">{t.nav.travelGuide}</Link></li>
              <li><Link to="/contact" className="hover:text-[#F5F0E7]">{t.nav.contact}</Link></li>
              <li><Link to="/admin" className="text-[#C9A978] hover:underline">{t.nav.admin}</Link></li>
            </ul>
          </div>

          <div data-reveal className="max-md:col-span-2 lg:col-span-3 space-y-4">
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
        </EditorialTextReveal>

        {/* Scroll-revealed architectural colophon wordmark */}
        <div className="py-8 sm:py-10 md:py-14 border-b border-[#F5F0E7]/12 overflow-hidden">
          <div ref={wordmarkRef}>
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
            <Link to="/privacy-policy" className="tap-area hover:text-[#F5F0E7]">{t.footer.privacy}</Link>
            <Link to="/terms" className="tap-area hover:text-[#F5F0E7]">{t.footer.terms}</Link>
          </div>
          {data.settings.demoNoticeEnabled && (
            <p className="text-[#F5F0E7]/55 max-w-md md:text-right max-md:pr-14">{t.footer.demoNote}</p>
          )}
        </div>
      </div>
    </footer>
  );
};
