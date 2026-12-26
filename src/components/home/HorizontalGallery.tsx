import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import type { MediaCategory } from '../../types/hospitality';
import { SafeImage } from '../common/SafeImage';
import { Lightbox } from '../common/Lightbox';
import { LineReveal, RevealMask } from '../motion/MotionPrimitives';
import { ScrollTrigger, gsap, withMotionTier } from '../motion/motionSystem';

const CATEGORIES: { id: MediaCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'patan', label: 'Patan' },
  { id: 'nagarjun', label: 'Nagarjun' },
  { id: 'bedrooms', label: 'Bedrooms' },
  { id: 'living', label: 'Living Spaces' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'exterior', label: 'Exterior' },
];

export const HorizontalGallery: React.FC = () => {
  const { data, language, t } = useRanas();
  const [category, setCategory] = useState<MediaCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const pinSectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const showProgress = (value: number) => {
    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0.12, value))})`;
    }
  };

  const items = useMemo(() => {
    const sorted = [...data.media].sort((a, b) => a.order - b.order);
    if (category === 'all') return sorted;
    return sorted.filter((m) => m.categories.includes(category));
  }, [data.media, category]);

  /**
   * Desktop: vertical scroll drives a horizontal track. Like the hero, the section is held by CSS
   * sticky inside a taller wrapper, because a ScrollTrigger pin registers as large layout shifts.
   * Phones and tablets: the rail keeps native swiping as its only horizontal control, so the two
   * gestures never compete; it glides in with the page and photos drift inside their frames.
   */
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const section = pinSectionRef.current;
    if (!wrapper || !section || items.length <= 1) return;

    return withMotionTier((tier) => {
      const track = trackRef.current;
      const rail = railRef.current;

      if (tier.name === 'desktop' && track) {
        const getScrollAmount = () => Math.max(0, track.scrollWidth - section.clientWidth + 96);
        const fitWrapper = () => {
          wrapper.style.height = `${section.offsetHeight + getScrollAmount()}px`;
        };
        fitWrapper();
        ScrollTrigger.addEventListener('refreshInit', fitWrapper);
        gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: () => `+=${getScrollAmount()}`,
            scrub: tier.scrub,
            invalidateOnRefresh: true,
            onUpdate: (self) => showProgress(self.progress),
          },
        });
        return () => {
          ScrollTrigger.removeEventListener('refreshInit', fitWrapper);
          wrapper.style.height = '';
        };
      }
      if (rail) {
        gsap.from(rail, {
          xPercent: 22,
          ease: 'none',
          scrollTrigger: { trigger: rail, start: 'top bottom', end: 'top 45%', scrub: tier.scrub },
        });
        gsap.utils.toArray<HTMLElement>('[data-rail-photo]', rail).forEach((photo) => {
          gsap.fromTo(
            photo,
            { xPercent: -6 },
            {
              xPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: photo.closest('[data-rail-card]'),
                scroller: rail,
                horizontal: true,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        });
      }
    }, wrapper);
  }, [items]);

  const updateMobileProgress = () => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (el.clientWidth > 0) showProgress(max > 0 ? el.scrollLeft / max : 1);
  };

  useEffect(() => {
    if (railRef.current) railRef.current.scrollLeft = 0;
    updateMobileProgress();
  }, [category, items.length]);

  const scrollMobileRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(480, el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <div ref={wrapperRef}>
      <section
        ref={pinSectionRef}
        className="lg:sticky lg:top-0 py-20 lg:py-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center bg-[#EAE2D3]/70 border-t border-b border-[#DED6C6] overflow-hidden"
      >
        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-8">
            <div className="lg:col-span-7">
              <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-2">
                {t.home.galleryLabel}
              </p>
              <LineReveal className="font-serif text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.05] text-[#1C1C1C] text-balance">
                {t.home.galleryHeading}
              </LineReveal>
            </div>

            <div className="lg:col-span-5 flex flex-col lg:items-end gap-3">
              <p className="text-xs text-[#5C5850] lg:text-right max-w-sm">
                {t.home.galleryConceptNote}
              </p>
              <Link
                to="/gallery"
                className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#20382F] hover:text-[#A15E45] whitespace-nowrap"
              >
                <span>Full Visual Journal</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Underline category tabs — single scrollable row on mobile */}
          <div className="flex items-center justify-between gap-3 border-b border-[#DED6C6] pb-3.5 mb-8">
            <div
              className="flex flex-nowrap md:flex-wrap items-center gap-x-5 sm:gap-x-6 gap-y-2 overflow-x-auto no-scrollbar pr-2"
              role="tablist"
              aria-label="Gallery categories"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.id}
                  onClick={() => setCategory(cat.id)}
                  className={`text-[11px] tracking-[0.16em] uppercase transition-colors cursor-pointer whitespace-nowrap pb-1.5 border-b shrink-0 ${
                    category === cat.id
                      ? 'text-[#1C1C1C] border-[#20382F]'
                      : 'text-[#5C5850] border-transparent hover:text-[#1C1C1C]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="flex lg:hidden items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => scrollMobileRail(-1)}
                aria-label="Scroll gallery left"
                className="w-11 h-11 border border-[#DED6C6] flex items-center justify-center text-[#1C1C1C]/80 hover:border-[#20382F] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
              </button>
              <button
                type="button"
                onClick={() => scrollMobileRail(1)}
                aria-label="Scroll gallery right"
                className="w-11 h-11 border border-[#DED6C6] flex items-center justify-center text-[#1C1C1C]/80 hover:border-[#20382F] cursor-pointer"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Scroll-Driven Track */}
        <div className="hidden lg:block w-full overflow-hidden pl-12">
          <div ref={trackRef} className="flex items-end gap-10 w-max pr-16">
            {items.map((item, idx) => {
              const sizeClass =
                idx % 3 === 0
                  ? 'w-[480px] xl:w-[540px] aspect-[16/10] max-h-[54vh]'
                  : idx % 3 === 1
                    ? 'w-[300px] xl:w-[340px] aspect-[4/5] max-h-[54vh]'
                    : 'w-[410px] xl:w-[460px] aspect-[4/3] max-h-[54vh]';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative shrink-0 text-left cursor-pointer"
                >
                  <div className={`relative overflow-hidden editorial-image-zoom bg-[#20382F]/10 ${sizeClass}`}>
                    <SafeImage
                      src={item.url}
                      alt={item.alt[language]}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-4 right-4 w-9 h-9 bg-[#152620]/75 text-[#F5F0E7] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-serif italic text-xs text-[#A15E45]">
                      Fig. {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-serif text-lg text-[#1C1C1C] group-hover:text-[#A15E45] transition-colors">
                      {item.title[language]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Phone & tablet swipe rail, bleeding off the right edge */}
        <div
          key={category}
          ref={railRef}
          onScroll={updateMobileProgress}
          className="lg:hidden flex items-end gap-4 sm:gap-6 overflow-x-auto overscroll-x-contain px-6 md:px-12 scroll-px-6 md:scroll-px-12 pb-4 snap-x snap-mandatory no-scrollbar"
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              data-rail-card
              onClick={() => setLightboxIndex(idx)}
              className="group relative shrink-0 snap-start text-left cursor-pointer w-[78vw] sm:w-[400px]"
            >
              <RevealMask delay={Math.min(idx, 2) * 0.12}>
                <div className="relative overflow-hidden aspect-[4/5] sm:aspect-[4/3] bg-[#20382F]/10">
                  {/* 14% wider than its frame, which hides the drift */}
                  <div data-rail-photo className="absolute inset-y-0 -inset-x-[7%]">
                    <SafeImage
                      src={item.url}
                      alt={item.alt[language]}
                      containerClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="absolute bottom-3 right-3 w-9 h-9 bg-[#152620]/75 text-[#F5F0E7] flex items-center justify-center">
                    <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </RevealMask>
              <div className="mt-3">
                <span className="font-serif italic text-xs text-[#A15E45] mr-2">
                  Fig. {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-serif text-lg text-[#1C1C1C]">{item.title[language]}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Hairline progress indicator */}
        <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 mt-6">
          <div className="h-px w-full bg-[#DED6C6] relative overflow-hidden">
            <div
              ref={progressRef}
              className="absolute inset-0 bg-[#20382F] origin-left"
              style={{ transform: 'scaleX(0.12)' }}
            />
          </div>
        </div>

        {items.length === 0 && (
          <p className="text-sm text-[#5C5850] py-8 px-6 md:px-12 max-w-[1440px] mx-auto w-full">
            {t.common.noResults}
          </p>
        )}

        <Lightbox
          items={items}
          activeIndex={lightboxIndex}
          language={language}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
          conceptLabel={t.common.conceptImageLabel}
        />
      </section>
    </div>
  );
};
