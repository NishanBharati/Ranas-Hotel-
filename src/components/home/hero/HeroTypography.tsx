import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { HeroSceneConfig } from '../../../data/heroScenes';
import type { Language } from '../../../types/hospitality';
import { trackEvent } from '../../../services/seo';

interface HeroTypographyProps {
  scene: HeroSceneConfig;
  language: Language;
  isActive: boolean;
  headingOverrideLines?: string[];
  subheadingOverride?: string;
  onOpenBookingModal?: (propertySlug?: 'patan' | 'nagarjun') => void;
  /** Scene 01 mounts visible so first frame is never blocked waiting for JS */
  isFirstScene?: boolean;
}

/**
 * Editorial typography overlay for a single hero scene.
 * Strictly exposes only the active scene to screen readers (`aria-hidden` + `inert`-style pointer gating).
 */
export const HeroTypography: React.FC<HeroTypographyProps> = ({
  scene,
  language,
  isActive,
  headingOverrideLines,
  subheadingOverride,
  onOpenBookingModal,
  isFirstScene = false,
}) => {
  const lines = headingOverrideLines ?? scene.headingLines[language];
  const description = subheadingOverride ?? scene.description[language];
  const HeadingTag = isFirstScene ? 'h1' : 'h2';

  const isArrival = scene.id === 'scene-01-arrival';

  return (
    <div
      data-hero-copy={scene.id}
      aria-hidden={!isActive}
      className={`hero-copy-scrim absolute inset-x-0 bottom-0 pb-[84px] sm:pb-24 lg:pb-20 xl:pb-24 short:pb-[68px] ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      } ${isFirstScene ? '' : 'invisible'}`}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-10 xl:px-12">
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 short:grid-cols-12 gap-5 lg:gap-8 items-end ${
            isArrival ? '' : 'max-w-3xl lg:max-w-none'
          }`}
        >
          {/* Primary editorial headline block */}
          <div className={isArrival ? 'lg:col-span-8 short:col-span-7' : 'lg:col-span-7 short:col-span-7'}>
            <p
              data-hero-stagger={scene.id}
              className="text-[11px] tracking-[0.26em] uppercase text-[#C9A978] mb-4"
            >
              {scene.eyebrow[language]}
            </p>

            <HeadingTag
              className={`font-serif font-normal tracking-[-0.015em] text-[#F5F0E7] text-balance ${
                isArrival
                  ? 'text-[clamp(2.85rem,6.8vw,6.15rem)] short:text-[2.6rem] leading-[0.98]'
                  : 'text-[clamp(2.6rem,5.2vw,4.85rem)] short:text-[2.4rem] leading-[1.01]'
              }`}
            >
              {lines.map((line, i) => (
                <span key={`${scene.id}-line-${i}`} className="block overflow-hidden pb-1">
                  <span
                    data-hero-line={scene.id}
                    className={`block ${i === 1 ? 'italic text-[#F5F0E7]/95' : ''}`}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </HeadingTag>

            {/* Optional quiet unboxed facility labels (Scene 05) */}
            {scene.facilities && scene.facilities.length > 0 && (
              <div
                data-hero-stagger={scene.id}
                className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tracking-[0.18em] uppercase text-[#F5F0E7]/78"
              >
                {scene.facilities.map((fac, idx) => (
                  <React.Fragment key={fac.en}>
                    <span>{fac[language]}</span>
                    {idx < scene.facilities!.length - 1 && (
                      <span aria-hidden="true" className="text-[#C9A978]/70">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          {/* Supporting copy & scene-specific CTAs */}
          <div
            className={`${
              isArrival ? 'lg:col-span-4 short:col-span-5' : 'lg:col-span-5 short:col-span-5 lg:max-w-md lg:justify-self-end'
            } space-y-5 lg:space-y-6 pb-1`}
          >
            <p
              data-hero-stagger={scene.id}
              className="text-[14px] md:text-[15px] text-[#F5F0E7]/88 leading-[1.7] max-w-sm"
            >
              {description}
            </p>

            {(scene.ctaLabel || scene.secondaryCtaLabel) && (
              <div
                data-hero-stagger={scene.id}
                className="flex flex-wrap items-center gap-x-7 gap-y-4"
              >
                {scene.ctaLabel && scene.ctaTo && (
                  isArrival ? (
                    <Link
                      to={scene.ctaTo}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex items-center min-h-[44px] bg-[#F5F0E7] text-[#152620] hover:bg-[#C9A978] hover:text-[#152620] transition-colors duration-300 px-7 py-3 text-[11px] tracking-[0.2em] uppercase whitespace-nowrap"
                    >
                      {scene.ctaLabel[language]}
                    </Link>
                  ) : (
                    <Link
                      to={scene.ctaTo}
                      tabIndex={isActive ? 0 : -1}
                      className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978] whitespace-nowrap min-h-[44px]"
                    >
                      <span>{scene.ctaLabel[language]}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )
                )}

                {scene.secondaryCtaLabel && (
                  onOpenBookingModal ? (
                    <button
                      type="button"
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => {
                        trackEvent('book_now_click', { location: scene.id });
                        onOpenBookingModal(scene.propertySlug);
                      }}
                      className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978] whitespace-nowrap cursor-pointer min-h-[44px]"
                    >
                      <span>{scene.secondaryCtaLabel[language]}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <Link
                      to={scene.secondaryCtaTo || '/booking'}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => trackEvent('book_now_click', { location: scene.id })}
                      className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] hover:text-[#C9A978] whitespace-nowrap min-h-[44px]"
                    >
                      <span>{scene.secondaryCtaLabel[language]}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
