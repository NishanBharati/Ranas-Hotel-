import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import {
  HERO_SCRIM_GRADIENTS,
  SPLIT_FINALE_PANELS,
  type HeroSceneConfig,
} from '../../../data/heroScenes';
import type { Language } from '../../../types/hospitality';
import { SafeImage } from '../../common/SafeImage';
import { isReducedMotion } from '../../motion/MotionPrimitives';
import { trackEvent } from '../../../services/seo';

gsap.registerPlugin(ScrollTrigger);

interface HeroMobileFallbackProps {
  scenes: HeroSceneConfig[];
  language: Language;
  headingOverrideLines?: string[];
  subheadingOverride?: string;
  onOpenBookingModal: (propertySlug?: 'patan' | 'nagarjun') => void;
  onSkipIntro: () => void;
  /** True when rendered due to prefers-reduced-motion on desktop as well */
  reducedMotionMode?: boolean;
}

/**
 * Intentionally art-directed vertical cinematic hero for mobile/tablet (< 1024px)
 * and users with prefers-reduced-motion enabled.
 * Zero heavy pinning, zero scroll trapping, immediate first-frame visibility, and full access
 * to all six storytelling chapters, property CTAs, and booking interactions.
 */
export const HeroMobileFallback: React.FC<HeroMobileFallbackProps> = ({
  scenes,
  language,
  headingOverrideLines,
  subheadingOverride,
  onOpenBookingModal,
  onSkipIntro,
  reducedMotionMode = false,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const openingScene = scenes[0];
  const storyScenes = scenes.slice(1, 5);
  const finaleScene = scenes[5];

  useEffect(() => {
    const root = rootRef.current;
    if (reducedMotionMode || isReducedMotion() || !root || root.getClientRects().length === 0) return;

    const ctx = gsap.context(() => {
      const blocks = root.querySelectorAll<HTMLElement>('[data-mobile-scene]');
      blocks.forEach((block) => {
        if (block.getClientRects().length === 0) return;
        const img = block.querySelector('img');
        const text = block.querySelectorAll('[data-mobile-reveal]');
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: 'top 84%',
            once: true,
          },
        });
        if (img) {
          tl.fromTo(img, { scale: 1.07 }, { scale: 1, duration: 1.05, ease: 'power3.out' }, 0);
        }
        if (text.length) {
          tl.fromTo(
            text,
            { y: 18, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            0.08
          );
        }
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotionMode]);

  const openingLines = headingOverrideLines ?? openingScene.headingLines[language];
  const openingDesc = subheadingOverride ?? openingScene.description[language];

  return (
    <div ref={rootRef} className="bg-[#152620] text-[#F5F0E7]">
      {/* Opening Full-Viewport Scene 01 — Always immediately visible */}
      <section className="relative min-h-[92svh] flex flex-col justify-end overflow-hidden bg-[#152620]">
        <div className="absolute inset-0">
          <SafeImage
            src={openingScene.imageSrc}
            alt={openingScene.alt[language]}
            loading="eager"
            fetchPriority="high"
            containerClassName="w-full h-full bg-[#152620]"
            className="w-full h-full object-cover"
            objectPosition={openingScene.mobileFocalPoint || openingScene.focalPoint}
          />
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: HERO_SCRIM_GRADIENTS.arrival }}
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 pt-28 pb-8 sm:pb-12 space-y-6">
          <p className="text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#C9A978]">
            {openingScene.eyebrow[language]}
          </p>

          <h1 className="font-serif text-[clamp(2.55rem,9vw,4.75rem)] leading-[1.01] font-normal tracking-[-0.015em] text-balance">
            {openingLines.map((line, i) => (
              <span key={`m-open-${i}`} className={`block ${i === 1 ? 'italic' : ''}`}>
                {line}
              </span>
            ))}
          </h1>

          <p className="text-sm sm:text-[15px] text-[#F5F0E7]/88 leading-[1.68] max-w-md">
            {openingDesc}
          </p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
            {openingScene.ctaLabel && openingScene.ctaTo && (
              <Link
                to={openingScene.ctaTo}
                className="inline-flex items-center min-h-[44px] bg-[#F5F0E7] text-[#152620] hover:bg-[#C9A978] transition-colors px-6 py-3 text-[11px] tracking-[0.18em] uppercase whitespace-nowrap"
              >
                {openingScene.ctaLabel[language]}
              </Link>
            )}
            {openingScene.secondaryCtaLabel && (
              <button
                type="button"
                onClick={() => {
                  trackEvent('book_now_click', { location: 'hero_mobile_opening' });
                  onOpenBookingModal();
                }}
                className="editorial-link text-[11px] tracking-[0.18em] uppercase text-[#F5F0E7] min-h-[44px] cursor-pointer whitespace-nowrap"
              >
                <span>{openingScene.secondaryCtaLabel[language]}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="pt-5 border-t border-[#F5F0E7]/16 flex items-center justify-between gap-4 text-[10px] tracking-[0.2em] uppercase text-[#F5F0E7]/72">
            <span className="tabular-nums">01 / 06</span>
            <button
              type="button"
              onClick={onSkipIntro}
              className="inline-flex items-center gap-1.5 text-[#C9A978] min-h-[36px] cursor-pointer"
            >
              <span>{language === 'ne' ? 'परिचय छोड्नुहोस्' : 'Skip Intro'}</span>
              <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Scenes 02 – 05: Flowing Editorial Chapters */}
      {storyScenes.map((scene) => (
        <section
          key={scene.id}
          data-mobile-scene={scene.id}
          className="border-t border-[#F5F0E7]/10 bg-[#152620]"
        >
          <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-[#152620]">
            <SafeImage
              src={scene.imageSrc}
              alt={scene.alt[language]}
              loading="lazy"
              containerClassName="w-full h-full"
              className="w-full h-full object-cover"
              objectPosition={scene.mobileFocalPoint || scene.focalPoint}
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(21,38,32,0.08) 0%, rgba(21,38,32,0.42) 100%)',
              }}
              aria-hidden="true"
            />
            <span className="absolute bottom-4 left-5 sm:left-8 text-[10px] tracking-[0.24em] uppercase text-[#F5F0E7]/90 tabular-nums">
              {scene.indexLabel} / 06
              {scene.propertyLabel ? ` · ${scene.propertyLabel[language]}` : ''}
            </span>
          </div>

          <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-4">
            <p
              data-mobile-reveal
              className="text-[10px] sm:text-[11px] tracking-[0.24em] uppercase text-[#C9A978]"
            >
              {scene.eyebrow[language]}
            </p>
            <h2
              data-mobile-reveal
              className="font-serif text-[clamp(2rem,6vw,3.25rem)] leading-[1.06] font-normal text-balance"
            >
              {scene.headingLines[language].join(' ')}
            </h2>
            <p
              data-mobile-reveal
              className="text-sm sm:text-[15px] text-[#F5F0E7]/82 leading-[1.7] max-w-xl"
            >
              {scene.description[language]}
            </p>

            {scene.facilities && scene.facilities.length > 0 && (
              <p
                data-mobile-reveal
                className="text-[11px] tracking-[0.16em] uppercase text-[#F5F0E7]/72 pt-1"
              >
                {scene.facilities.map((f) => f[language]).join(' · ')}
              </p>
            )}

            {scene.ctaLabel && scene.ctaTo && (
              <div data-mobile-reveal className="pt-2">
                <Link
                  to={scene.ctaTo}
                  className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978] min-h-[44px]"
                >
                  <span>{scene.ctaLabel[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </section>
      ))}

      {/* Scene 06: Split-Panel Finale (Stacked on phone, side-by-side on tablet/reduced-desktop) */}
      <section
        data-mobile-scene={finaleScene.id}
        className="border-t border-[#F5F0E7]/12 bg-[#152620]"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-8 space-y-4">
          <div className="flex items-center justify-between text-[10px] tracking-[0.24em] uppercase">
            <span className="text-[#C9A978]">{finaleScene.eyebrow[language]}</span>
            <span className="tabular-nums text-[#F5F0E7]/65">06 / 06</span>
          </div>
          <h2 className="font-serif text-[clamp(2.1rem,6.4vw,3.6rem)] leading-[1.04] text-balance">
            {finaleScene.headingLines[language][0]}{' '}
            <span className="italic">{finaleScene.headingLines[language][1]}</span>
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 ${
            reducedMotionMode ? 'md:grid-cols-2' : 'sm:grid-cols-2'
          } border-t border-b border-[#F5F0E7]/14`}
        >
          {SPLIT_FINALE_PANELS.map((panel, idx) => (
            <Link
              key={panel.id}
              to={panel.ctaTo}
              className={`group relative block aspect-[4/3] sm:aspect-[5/4] overflow-hidden ${
                idx === 0 ? 'sm:border-r border-[#C9A978]/35' : ''
              }`}
            >
              <SafeImage
                src={panel.imageSrc}
                alt={panel.alt[language]}
                loading="lazy"
                containerClassName="w-full h-full"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                objectPosition={panel.focalPoint}
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16,24,20,0.12) 0%, rgba(16,24,20,0.45) 55%, rgba(16,24,20,0.88) 100%)',
                }}
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 space-y-2">
                <p
                  className="text-[10px] tracking-[0.22em] uppercase"
                  style={{ color: panel.accentHex === '#A15E45' ? '#E2A890' : '#C9A978' }}
                >
                  {panel.conceptSubtitle[language]}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl text-[#F5F0E7] leading-tight">
                  {panel.propertyLabel[language]}
                </h3>
                <span className="editorial-link text-[11px] tracking-[0.18em] uppercase text-[#F5F0E7] pt-1">
                  <span>{panel.ctaLabel[language]}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#F5F0E7]/65 max-w-md">
            {language === 'ne'
              ? 'ग्राहक प्रस्तुतिको लागि तयार अवधारणात्मक वास्तुकला तस्बिरहरू।'
              : 'Concept architectural imagery for client presentation — replaceable via Demo Admin.'}
          </p>
          <button
            type="button"
            onClick={() => {
              trackEvent('book_now_click', { location: 'hero_mobile_finale' });
              onOpenBookingModal();
            }}
            className="inline-flex items-center justify-center min-h-[46px] bg-[#F5F0E7] text-[#152620] hover:bg-[#C9A978] transition-colors px-7 py-3 text-[11px] tracking-[0.2em] uppercase whitespace-nowrap cursor-pointer"
          >
            {language === 'ne' ? 'बसाइ बुक गर्नुहोस्' : 'Book Your Stay'}
          </button>
        </div>
      </section>
    </div>
  );
};
