import React from 'react';
import { ArrowDownRight } from 'lucide-react';
import type { HeroSceneConfig } from '../../../data/heroScenes';
import type { Language } from '../../../types/hospitality';

interface HeroProgressProps {
  scenes: HeroSceneConfig[];
  activeIndex: number;
  progress: number;
  language: Language;
  onJumpToScene: (index: number) => void;
  onSkipIntro: () => void;
  progressLineRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Subtle luxury bottom progress bar for the pinned cinematic hero.
 * Right padding keeps Skip Intro clear of the floating WhatsApp button.
 * Displays `01 / 06`, current property label, hairline progress fill, interactive chapter steps,
 * an initial `SCROLL TO DISCOVER` cue that dissolves once scrolling begins, and `Skip Intro`.
 */
export const HeroProgress: React.FC<HeroProgressProps> = ({
  scenes,
  activeIndex,
  progress,
  language,
  onJumpToScene,
  onSkipIntro,
  progressLineRef,
}) => {
  const activeScene = scenes[activeIndex] || scenes[0];
  const hasScrolled = progress > 0.035;
  const scrollCueLabel = language === 'ne' ? 'अन्वेषण गर्न स्क्रोल गर्नुहोस्' : 'Scroll to discover';
  const skipLabel = language === 'ne' ? 'परिचय छोड्नुहोस्' : 'Skip Intro';

  return (
    <div
      className="absolute bottom-0 inset-x-0 z-40 pointer-events-none"
      aria-label="Hero journey progress"
    >
      <div className="max-w-[1440px] mx-auto pl-6 md:pl-10 xl:pl-12 pr-[84px] min-[1600px]:pr-12 pb-3 lg:pb-5 pt-2 lg:pt-4 short:py-1 border-t border-[#F5F0E7]/15 flex items-center justify-between gap-4 text-[10px] tracking-[0.22em] uppercase text-[#F5F0E7]/78">
        {/* Left: Scene counter + hairline progress track + property label */}
        <div className="flex items-center gap-4 min-w-0 max-sm:flex-1">
          <span className="tabular-nums text-[#F5F0E7] whitespace-nowrap shrink-0">
            {activeScene.indexLabel} / {String(scenes.length).padStart(2, '0')}
          </span>

          <div
            className="relative flex-1 sm:flex-none sm:w-24 md:w-36 lg:w-44 h-px bg-[#F5F0E7]/25 overflow-hidden"
            aria-hidden="true"
          >
            <div
              ref={progressLineRef}
              className="absolute inset-0 bg-[#C9A978] origin-left"
              style={{ transform: 'scaleX(0.06)' }}
            />
          </div>

          <span className="hidden md:inline truncate text-[#F5F0E7]/70">
            {activeScene.propertyLabel?.[language] || 'RANAS STAY'}
          </span>
        </div>

        {/* Center: Quiet clickable chapter ticks (desktop) */}
        <div
          className="hidden lg:flex items-center gap-2.5 pointer-events-auto"
          role="group"
          aria-label="Jump to hero scene"
        >
          {scenes.map((scene, idx) => {
            const current = idx === activeIndex;
            return (
              <button
                key={scene.id}
                type="button"
                onClick={() => onJumpToScene(idx)}
                aria-label={`Scene ${scene.indexLabel}: ${scene.propertyLabel?.[language] || scene.eyebrow[language]}`}
                aria-current={current ? 'step' : undefined}
                className="group py-2 px-0.5 cursor-pointer"
              >
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    current
                      ? 'w-7 bg-[#C9A978]'
                      : 'w-2.5 bg-[#F5F0E7]/30 group-hover:bg-[#F5F0E7]/70'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Right: Scroll cue (fades out after scrolling) + Skip Intro action */}
        <div className="flex items-center gap-5 shrink-0 pointer-events-auto">
          <span
            className={`hidden sm:inline-flex items-center gap-2.5 text-[#F5F0E7]/75 transition-opacity duration-500 whitespace-nowrap ${
              hasScrolled ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
          >
            <span>{scrollCueLabel}</span>
            <span className="relative w-px h-3.5 bg-[#F5F0E7]/25 overflow-hidden" aria-hidden="true">
              <span className="absolute inset-0 bg-[#C9A978] scroll-hairline-runner" />
            </span>
          </span>

          <button
            type="button"
            onClick={onSkipIntro}
            className="inline-flex items-center gap-1.5 text-[#C9A978] hover:text-[#F5F0E7] transition-colors cursor-pointer whitespace-nowrap min-h-[44px] lg:min-h-[32px]"
          >
            <span>{skipLabel}</span>
            <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
