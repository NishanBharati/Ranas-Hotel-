import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import { SafeImage } from '../common/SafeImage';
import { EditorialTextReveal, RevealMask, isReducedMotion } from '../motion/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

export const PinnedPropertyShowcase: React.FC = () => {
  const { publishedProperties, language, t, getMediaItem } = useRanas();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (isReducedMotion() || publishedProperties.length < 2) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const el = wrapperRef.current;
      if (!el || el.getClientRects().length === 0) return;
      const ctx = gsap.context(() => {
        const count = publishedProperties.length;
        ScrollTrigger.create({
          trigger: el,
          start: 'top top',
          end: `+=${count * 95}%`,
          pin: true,
          scrub: 0.45,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, self.progress)})`;
            }
            const idx = Math.min(count - 1, Math.floor(self.progress * count));
            setActiveIndex(idx);
          },
        });
      }, wrapperRef);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [publishedProperties.length]);

  const activeProp = publishedProperties[activeIndex] || publishedProperties[0];
  if (!activeProp) return null;

  const isHeritage = activeProp.theme === 'heritage';

  return (
    <section aria-label="Signature Property Showcase">
      {/* Desktop Split-Bleed Architectural Exhibition with Continuous Scroll Progress */}
      <div
        ref={wrapperRef}
        className={`hidden lg:grid relative min-h-screen w-full grid-cols-12 transition-colors duration-700 ease-out ${
          isHeritage ? 'bg-[#EAE2D3] text-[#1C1C1C]' : 'bg-[#20382F] text-[#F5F0E7]'
        }`}
      >
        {/* Top scrubbed scroll-progress hairline */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-current/10 z-20">
          <div
            ref={progressBarRef}
            className={`h-full origin-left ${isHeritage ? 'bg-[#A15E45]' : 'bg-[#C9A978]'}`}
            style={{ transform: 'scaleX(0.05)' }}
          />
        </div>

        {/* Full-height Edge-to-Edge Photographic Half */}
        <div className="col-span-6 xl:col-span-7 relative min-h-screen overflow-hidden">
          {publishedProperties.map((prop, idx) => {
            const media = getMediaItem(prop.heroImageId);
            const active = idx === activeIndex;
            return (
              <div
                key={prop.id}
                className="absolute inset-0 transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[transform,opacity,clip-path]"
                style={{
                  opacity: active ? 1 : 0,
                  transform: active ? 'scale(1)' : 'scale(1.07)',
                  clipPath: active ? 'inset(0% 0% 0% 0%)' : 'inset(6% 0% 6% 0%)',
                  pointerEvents: active ? 'auto' : 'none',
                }}
              >
                <SafeImage
                  src={media?.url}
                  alt={media?.alt[language] || prop.displayName}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
                <div
                  className="absolute bottom-0 inset-x-0 px-10 py-6 text-[11px] tracking-[0.06em] text-[#F5F0E7]/85"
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

        {/* Luxury Editorial Narrative Half with Animated Text Crossfade */}
        <div className="col-span-6 xl:col-span-5 flex flex-col justify-between lg:px-10 xl:px-16 py-14 xl:py-16">
          <div className="flex items-center justify-between border-b border-current/15 pb-5">
            <span className="text-[11px] tracking-[0.22em] uppercase tabular-nums opacity-75">
              {String(activeIndex + 1).padStart(2, '0')} —{' '}
              {String(publishedProperties.length).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-6">
              {publishedProperties.map((prop, i) => (
                <button
                  key={prop.id}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={`text-[11px] tracking-[0.16em] uppercase cursor-pointer transition-all pb-1 border-b ${
                    i === activeIndex
                      ? 'opacity-100 border-current'
                      : 'opacity-45 border-transparent hover:opacity-80'
                  }`}
                >
                  {prop.slug === 'patan'
                    ? 'Patan'
                    : prop.slug === 'nagarjun'
                      ? 'Nagarjun'
                      : prop.displayName}
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeProp.id}
              initial={isReducedMotion() ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReducedMotion() ? { opacity: 1 } : { opacity: 0, y: -14 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-7 my-auto py-12"
            >
              <p
                className={`text-[11px] tracking-[0.24em] uppercase ${
                  isHeritage ? 'text-[#A15E45]' : 'text-[#C9A978]'
                }`}
              >
                {activeProp.conceptLabel[language]}
                {activeProp.formerName ? ` · Formerly ${activeProp.formerName}` : ''}
              </p>

              <div>
                <p className="text-xs tracking-[0.18em] uppercase opacity-65 mb-2">
                  {activeProp.displayName}
                </p>
                <h2 className="font-serif text-[clamp(2.35rem,3.6vw,4.25rem)] leading-[1.04] font-normal text-balance">
                  {activeProp.showcaseHeading[language]}
                </h2>
              </div>

              <p className="text-[15px] leading-[1.75] opacity-80 max-w-md">
                {activeProp.shortDescription[language]}
              </p>

              <ul className="border-t border-current/15 pt-5 space-y-2 text-xs opacity-75">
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

          <div className="border-t border-current/15 pt-6 flex items-end justify-between gap-6">
            <p className="text-xs opacity-65 max-w-[24ch] leading-relaxed">
              {activeProp.locationShort[language]}
            </p>

            <Link
              to={`/properties/${activeProp.slug}`}
              className={`editorial-link text-[11px] tracking-[0.2em] uppercase whitespace-nowrap shrink-0 ${
                isHeritage
                  ? 'text-[#1C1C1C] hover:text-[#A15E45]'
                  : 'text-[#F5F0E7] hover:text-[#C9A978]'
              }`}
            >
              <span>
                {t.home.discoverPrefix}{' '}
                {activeProp.slug === 'patan'
                  ? 'Patan'
                  : activeProp.slug === 'nagarjun'
                    ? 'Nagarjun'
                    : ''}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Natural Vertical Exhibition */}
      <div className="lg:hidden">
        {publishedProperties.map((prop, idx) => {
          const media = getMediaItem(prop.heroImageId);
          const heritage = prop.theme === 'heritage';
          return (
            <div
              key={prop.id}
              className={`${
                heritage ? 'bg-[#EAE2D3] text-[#1C1C1C]' : 'bg-[#20382F] text-[#F5F0E7]'
              }`}
            >
              <RevealMask>
                <SafeImage
                  src={media?.url}
                  alt={media?.alt[language] || prop.displayName}
                  containerClassName="aspect-[4/3] w-full overflow-hidden"
                  className="w-full h-full object-cover"
                />
              </RevealMask>
              <EditorialTextReveal className="px-5 sm:px-6 md:px-10 py-10 sm:py-12 space-y-5">
                <div data-reveal className="flex items-center justify-between text-[11px] tracking-[0.2em] uppercase border-b border-current/15 pb-3">
                  <span className={heritage ? 'text-[#A15E45]' : 'text-[#C9A978]'}>
                    {prop.conceptLabel[language]}
                  </span>
                  <span className="tabular-nums opacity-65">
                    {String(idx + 1).padStart(2, '0')} /{' '}
                    {String(publishedProperties.length).padStart(2, '0')}
                  </span>
                </div>

                <div data-reveal>
                  <p className="text-[11px] tracking-[0.16em] uppercase opacity-65 mb-1">
                    {prop.displayName}
                  </p>
                  <h2 className="font-serif text-[2rem] sm:text-4xl leading-[1.08] text-balance">
                    {prop.showcaseHeading[language]}
                  </h2>
                </div>

                <p data-reveal className="text-sm leading-relaxed opacity-85">
                  {prop.shortDescription[language]}
                </p>

                <div data-reveal className="pt-2">
                  <Link
                    to={`/properties/${prop.slug}`}
                    className={`editorial-link text-[11px] tracking-[0.2em] uppercase min-h-[44px] ${
                      heritage ? 'text-[#1C1C1C]' : 'text-[#F5F0E7]'
                    }`}
                  >
                    <span>
                      {t.home.discoverPrefix}{' '}
                      {prop.slug === 'patan' ? 'Patan' : prop.slug === 'nagarjun' ? 'Nagarjun' : ''}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </EditorialTextReveal>
            </div>
          );
        })}
      </div>
    </section>
  );
};
