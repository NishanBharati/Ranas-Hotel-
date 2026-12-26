import React, { useMemo, useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Maximize2 } from 'lucide-react';
import { useRanas } from '../../context/RanasContext';
import type { MediaCategory } from '../../types/hospitality';
import { SafeImage } from '../common/SafeImage';
import { Lightbox } from '../common/Lightbox';
import { isReducedMotion } from '../motion/MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);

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
  const [progress, setProgress] = useState(0);

  const pinSectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const desktopProgressRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => {
    const sorted = [...data.media].sort((a, b) => a.order - b.order);
    if (category === 'all') return sorted;
    return sorted.filter((m) => m.categories.includes(category));
  }, [data.media, category]);

  // Desktop ScrollTrigger-driven horizontal track
  useEffect(() => {
    if (isReducedMotion() || items.length <= 1) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const ctx = gsap.context(() => {
        const track = trackRef.current;
        const container = pinSectionRef.current;
        if (!track || !container || track.getClientRects().length === 0 || container.getClientRects().length === 0) return;

        const getScrollAmount = () => Math.max(0, track.scrollWidth - container.clientWidth + 96);

        gsap.to(track, {
          x: () => -getScrollAmount(),
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: () => `+=${getScrollAmount()}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (desktopProgressRef.current) {
                desktopProgressRef.current.style.transform = `scaleX(${Math.max(0.1, self.progress)})`;
              }
            },
          },
        });
      }, pinSectionRef);

      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [items, category]);

  const updateMobileProgress = () => {
    const el = railRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 0) {
      setProgress(1);
      return;
    }
    setProgress(Math.min(1, Math.max(0, el.scrollLeft / max)));
  };

  useEffect(() => {
    updateMobileProgress();
    if (railRef.current) railRef.current.scrollLeft = 0;
  }, [category, items.length]);

  const scrollMobileRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(480, el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <section
      ref={pinSectionRef}
      className="py-20 lg:py-0 lg:min-h-screen lg:flex lg:flex-col lg:justify-center bg-[#EAE2D3]/70 border-t border-b border-[#DED6C6] overflow-hidden"
    >
      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-8">
          <div className="lg:col-span-7">
            <p className="text-[11px] tracking-[0.24em] uppercase text-[#A15E45] mb-2">
              {t.home.galleryLabel}
            </p>
            <h2 className="font-serif text-[clamp(2.2rem,4vw,3.5rem)] leading-[1.05] text-[#1C1C1C] text-balance">
              {t.home.galleryHeading}
            </h2>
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
              className="w-10 h-10 border border-[#DED6C6] flex items-center justify-center text-[#1C1C1C]/80 hover:border-[#20382F] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.5]" />
            </button>
            <button
              type="button"
              onClick={() => scrollMobileRail(1)}
              aria-label="Scroll gallery right"
              className="w-10 h-10 border border-[#DED6C6] flex items-center justify-center text-[#1C1C1C]/80 hover:border-[#20382F] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Scroll-Driven Track */}
      <div className="hidden lg:block w-full overflow-hidden pl-12">
        <div ref={trackRef} className="flex items-end gap-10 w-max pr-16 will-change-transform">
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

      {/* Mobile & Tablet Swipeable Rail Fallback */}
      <div className="lg:hidden px-5 sm:px-6 md:px-12">
        <div
          ref={railRef}
          onScroll={updateMobileProgress}
          className="flex items-end gap-5 sm:gap-6 overflow-x-auto pb-4 snap-x snap-mandatory no-scrollbar"
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group relative shrink-0 snap-start text-left cursor-pointer w-[82vw] sm:w-[400px]"
            >
              <div className="relative overflow-hidden aspect-[4/3] bg-[#20382F]/10">
                <SafeImage
                  src={item.url}
                  alt={item.alt[language]}
                  containerClassName="w-full h-full"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3">
                <span className="font-serif italic text-xs text-[#A15E45] mr-2">
                  Fig. {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="font-serif text-lg text-[#1C1C1C]">{item.title[language]}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Hairline progress indicator */}
      <div className="max-w-[1440px] w-full mx-auto px-6 md:px-12 mt-6">
        <div className="h-px w-full bg-[#DED6C6] relative overflow-hidden">
          <div
            ref={desktopProgressRef}
            className="hidden lg:block absolute inset-y-0 left-0 w-full bg-[#20382F] origin-left"
            style={{ transform: 'scaleX(0.1)' }}
          />
          <div
            className="lg:hidden absolute inset-y-0 left-0 w-full bg-[#20382F] origin-left transition-transform duration-150"
            style={{ transform: `scaleX(${Math.max(0.15, progress)})` }}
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
  );
};
