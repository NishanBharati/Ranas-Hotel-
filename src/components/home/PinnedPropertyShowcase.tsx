import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import { SafeImage } from '../common/SafeImage';
import { type ScrollTrigger, gsap, withMotionTier } from '../motion/motionSystem';
import { scrollToTarget } from '../../utils/scroll';

const shortName = (prop: { slug: string; displayName: string }) =>
  prop.slug === 'patan' ? 'Patan' : prop.slug === 'nagarjun' ? 'Nagarjun' : prop.displayName;

/**
 * Full-screen property story on every screen size: photo beside the text in landscape, above it in
 * portrait. Held with CSS sticky (see CinematicHero) while scroll wipes one property over the next.
 * Reduced motion keeps the same layout at natural height and switches with the tabs.
 */

export const PinnedPropertyShowcase: React.FC = () => {
  const { publishedProperties, language, t, getMediaItem } = useRanas();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const triggerRef = useRef<ScrollTrigger | null>(null);
  const count = publishedProperties.length;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || count < 2) return;

    const cleanup = withMotionTier((tier) => {
      const layers = gsap.utils.toArray<HTMLElement>('[data-show-layer]', wrapper);
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: tier.scrub,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
            }
            setActiveIndex(Math.min(count - 1, Math.floor(self.progress * count + 0.1)));
          },
        },
      });
      triggerRef.current = tl.scrollTrigger ?? null;

      // One unit per property; each wipe straddles the boundary between two of them
      layers.forEach((layer, i) => {
        const photo = layer.firstElementChild;
        if (i > 0) {
          tl.fromTo(
            layer,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' },
            i - 0.4
          );
        }
        tl.fromTo(photo, { scale: 1.16 }, { scale: 1, duration: 1 }, Math.max(0, i - 0.4));
      });
      tl.set({}, {}, count);
    }, wrapper);

    return () => {
      triggerRef.current = null;
      cleanup();
    };
  }, [count]);

  const showProperty = (i: number) => {
    const st = triggerRef.current;
    if (st) scrollToTarget(st.start + ((i + 0.3) / count) * (st.end - st.start));
    else setActiveIndex(i);
  };

  const activeProp = publishedProperties[activeIndex] || publishedProperties[0];
  if (!activeProp) return null;

  const isHeritage = activeProp.theme === 'heritage';

  return (
    <section aria-label="Signature Property Showcase">
      <div
        ref={wrapperRef}
        style={{ '--n': count > 1 ? count : 0 } as React.CSSProperties}
        className="motion-safe:h-[calc(100lvh+var(--n)*60svh)] lg:motion-safe:h-[calc(100lvh+var(--n)*95svh)]"
      >
        <div
          className={`motion-safe:sticky top-0 min-h-svh motion-safe:h-lvh overflow-hidden grid portrait:grid-rows-[46svh_minmax(0,1fr)] landscape:grid-cols-12 transition-colors duration-700 ease-out ${
            isHeritage ? 'bg-[#EAE2D3] text-[#1C1C1C]' : 'bg-[#20382F] text-[#F5F0E7]'
          }`}
        >
          {/* Scroll-progress hairline, directly under the fixed header */}
          <div className="absolute top-[68px] sm:top-[72px] md:top-20 inset-x-0 h-[2px] bg-current/10 z-20 motion-reduce:hidden">
            <div
              ref={progressBarRef}
              className={`h-full origin-left ${isHeritage ? 'bg-[#A15E45]' : 'bg-[#C9A978]'}`}
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>

          <div className="landscape:col-span-6 xl:landscape:col-span-7 relative overflow-hidden">
            {publishedProperties.map((prop, idx) => {
              const media = getMediaItem(prop.heroImageId);
              return (
                <div
                  key={prop.id}
                  data-show-layer
                  aria-hidden={idx !== activeIndex}
                  className={`absolute inset-0 overflow-hidden ${
                    idx === activeIndex ? '' : 'motion-reduce:opacity-0'
                  }`}
                >
                  <SafeImage
                    src={media?.url}
                    alt={media?.alt[language] || prop.displayName}
                    containerClassName="w-full h-full"
                    className="w-full h-full object-cover"
                    sizes="max(60vw, 100vh)"
                  />
                  <div
                    className="absolute bottom-0 inset-x-0 px-6 md:px-10 pt-8 pb-3 lg:py-6 text-[11px] tracking-[0.06em] text-[#F5F0E7]/85 short:hidden"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 0%, rgba(21,38,32,0.7) 100%)',
                    }}
                  >
                    {media?.caption[language]}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom padding in portrait keeps the link above the address bar (100lvh - 100svh) */}
          <div className="landscape:col-span-6 xl:landscape:col-span-5 min-w-0 flex flex-col justify-between px-6 md:px-10 xl:px-16 pt-2 pb-[calc(100lvh-100svh+1rem)] md:portrait:py-10 landscape:pt-24 landscape:pb-14 short:landscape:pt-[76px] short:landscape:pb-3">
            <div className="flex items-center justify-between border-b border-current/15 lg:pb-3">
              <span className="text-[11px] tracking-[0.22em] uppercase tabular-nums opacity-75">
                {String(activeIndex + 1).padStart(2, '0')} — {String(count).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-5 md:gap-6">
                {publishedProperties.map((prop, i) => (
                  <button
                    key={prop.id}
                    type="button"
                    aria-pressed={i === activeIndex}
                    onClick={() => showProperty(i)}
                    className={`text-[11px] tracking-[0.16em] uppercase cursor-pointer transition-opacity min-h-[44px] ${
                      i === activeIndex
                        ? 'opacity-100 underline underline-offset-8'
                        : 'opacity-55 hover:opacity-80'
                    }`}
                  >
                    {shortName(prop)}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProp.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14, transition: { duration: 0.18 } }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-3 md:space-y-6 my-auto py-3 lg:py-8 short:py-1 short:space-y-2"
              >
                <p
                  className={`text-[11px] tracking-[0.18em] md:tracking-[0.24em] uppercase ${
                    isHeritage ? 'text-[#A15E45]' : 'text-[#C9A978]'
                  }`}
                >
                  {activeProp.conceptLabel[language]}
                  {activeProp.formerName ? ` · Formerly ${activeProp.formerName}` : ''}
                </p>

                <div>
                  <p className="text-xs tracking-[0.18em] uppercase opacity-65 mb-1.5 md:mb-2 short:hidden">
                    {activeProp.displayName}
                  </p>
                  <h2 className="font-serif text-[clamp(1.75rem,3.6vw,4.25rem)] md:portrait:text-5xl short:text-2xl leading-[1.06] font-normal text-balance">
                    {activeProp.showcaseHeading[language]}
                  </h2>
                </div>

                <p className="text-sm lg:text-[15px] leading-[1.65] lg:leading-[1.75] opacity-85 max-w-md line-clamp-4 lg:line-clamp-none short:hidden">
                  {activeProp.shortDescription[language]}
                </p>

                <ul className="hidden md:block short:hidden border-t border-current/15 pt-5 space-y-2 text-xs opacity-75">
                  {activeProp.highlights.slice(0, 3).map((hl, i) => (
                    <li key={i} className="flex items-baseline gap-3">
                      <span className="tabular-nums opacity-60">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{hl[language]}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="border-t border-current/15 pt-2 md:pt-6 pr-16 lg:pr-0 flex items-center justify-between gap-6">
              <Link
                to={`/properties/${activeProp.slug}`}
                className={`editorial-link text-[11px] tracking-[0.2em] uppercase whitespace-nowrap shrink-0 order-last max-lg:order-first ${
                  isHeritage
                    ? 'text-[#1C1C1C] hover:text-[#A15E45]'
                    : 'text-[#F5F0E7] hover:text-[#C9A978]'
                }`}
              >
                <span>
                  {t.home.discoverPrefix} {shortName(activeProp)}
                </span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              <p className="max-sm:hidden text-xs opacity-65 max-w-[24ch] leading-relaxed">
                {activeProp.locationShort[language]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
