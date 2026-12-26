import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../../../context/RanasContext';
import {
  HERO_IMAGE_RATIO,
  HERO_SCENES,
  MATCH_CUT_WINDOW_INSET,
  SPLIT_FINALE_PANELS,
} from '../../../data/heroScenes';
import { SafeImage } from '../../common/SafeImage';
import { isReducedMotion } from '../../motion/MotionPrimitives';
import { type ScrollTrigger, gsap, withMotionTier } from '../../motion/motionSystem';
import { trackEvent } from '../../../services/seo';
import { scrollToTarget } from '../../../utils/scroll';
import { HeroSceneLayer } from './HeroSceneLayer';
import { HeroTypography } from './HeroTypography';
import { HeroProgress } from './HeroProgress';
import { HeroBookingModal } from './HeroBookingCTA';
import { HeroReducedMotion } from './HeroReducedMotion';

function getSceneIndexForProgress(progress: number): number {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = HERO_SCENES.length - 1; i >= 0; i -= 1) {
    if (clamped >= HERO_SCENES[i].start) return i;
  }
  return 0;
}

/**
 * RANAS STAY — Module 01: Immersive Cinematic Scroll-Triggered Hero Experience.
 *
 * Every screen size gets the same six scenes from ONE master timeline scrubbed by scroll, so
 * scrolling back reverses each doorway mask, window match-cut, camera move and text transition.
 *
 * The stage is held with CSS `position: sticky` inside a tall wrapper (scroll length = wrapper
 * height) rather than a ScrollTrigger pin: the browser pins it on the compositor, so it cannot
 * jitter or jump during touch momentum. Photography fills 100lvh and copy sits in 100svh, so
 * nothing resizes or hides when a phone's address bar expands or collapses.
 *
 * Reduced-motion users get the same content as a plain vertical sequence (`HeroReducedMotion`).
 */
export const CinematicHero: React.FC = () => {
  const { data, language } = useRanas();

  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef(0);
  const hasScrolledRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loadAllScenes, setLoadAllScenes] = useState(false);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingPropertySlug, setBookingPropertySlug] = useState<'patan' | 'nagarjun' | undefined>(
    undefined
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => isReducedMotion());

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => setReducedMotion(motionMq.matches);
    motionMq.addEventListener('change', onMotionChange);
    return () => motionMq.removeEventListener('change', onMotionChange);
  }, []);

  // Scenes 02-06 load once Scene 01 has had the connection to itself, or on the first scroll
  useEffect(() => {
    const load = () => setLoadAllScenes(true);
    const timer = window.setTimeout(load, document.readyState === 'complete' ? 250 : 2000);
    window.addEventListener('load', load, { once: true });
    window.addEventListener('scroll', load, { once: true, passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('load', load);
      window.removeEventListener('scroll', load);
    };
  }, []);

  // Broadcast hero active state so Navbar stays transparent over the full pinned hero
  const broadcastHeroState = useCallback((active: boolean) => {
    window.dispatchEvent(new CustomEvent('ranas:hero-state', { detail: { active } }));
  }, []);

  // Optional admin override for Scene 01 headline/subheadline (keeps Demo Admin live)
  const scene01OverrideLines = [
    data.settings.heroHeadingLine1[language],
    data.settings.heroHeadingLine2[language],
  ].filter(Boolean);
  const scene01Subheading = data.settings.heroSubheading[language];

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const stage = stageRef.current;
    if (reducedMotion || !wrapper || !stage) return;

    const cleanup = withMotionTier((tier) => {
      const q = gsap.utils.selector(stage);
      const isPortrait = () => stage.clientHeight > stage.clientWidth;

      // Horizontal camera position that centres `fraction` of the photo, never past its edges
      const panX = (id: string, end: 0 | 1) => () => {
        const pan = HERO_SCENES.find((s) => s.id === id)?.portraitPan;
        if (!pan || !isPortrait()) return 0;
        const view = stage.clientWidth;
        const photo = Math.max(view, stage.clientHeight * HERO_IMAGE_RATIO);
        return Math.min(0, Math.max(view - photo, view / 2 - pan[end] * photo));
      };
      // Sideways drift only applies to landscape framing; portrait uses panX instead
      const drift = (percent: number) => () => (isPortrait() ? 0 : percent);

      // Clip matching the carved doorway in Scene 01, wherever this screen's crop puts it
      const doorway = () => {
        const photo = Math.max(stage.clientWidth, stage.clientHeight * HERO_IMAGE_RATIO);
        const side = Math.max(6, 50 - (5.4 * photo) / stage.clientWidth);
        return `inset(43% ${side}% 28% ${side}%)`;
      };
      const matchWindow = () => MATCH_CUT_WINDOW_INSET[isPortrait() ? 'portrait' : 'landscape'];
      const FULL = 'inset(0% 0% 0% 0%)';
      const FROM_RIGHT = 'inset(0% 0% 0% 100%)';

      // Opening arrival motion, on the inner <img> so it never fights the scrubbed camera
      gsap.from(q('[data-hero-layer="scene-01-arrival"] img'), {
        scale: 1.07,
        duration: 1.25,
        ease: 'power3.out',
        clearProps: 'transform',
      });
      gsap.from(q('[data-hero-line="scene-01-arrival"]'), {
        yPercent: 28,
        opacity: 0.72,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power4.out',
        clearProps: 'opacity,transform',
      });

      // ONE MASTER TIMELINE (100 units == 0%..100% of the hero's scroll length)
      const master = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: wrapper,
          start: 'top top',
          end: 'bottom bottom',
          scrub: tier.scrub,
          invalidateOnRefresh: true,
          onToggle: (self) => broadcastHeroState(self.isActive),
          onUpdate: (self) => {
            const p = self.progress;
            if (progressLineRef.current) {
              progressLineRef.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
            }
            const nextIdx = getSceneIndexForProgress(p);
            if (nextIdx !== activeIndexRef.current) {
              activeIndexRef.current = nextIdx;
              setActiveIndex(nextIdx);
            }
            if (hasScrolledRef.current !== p > 0.035) {
              hasScrolledRef.current = p > 0.035;
              setScrollProgress(p);
            }
          },
        },
      });
      scrollTriggerRef.current = master.scrollTrigger ?? null;

      /** Unmask a scene over the previous one, which is then hidden to free its GPU layer. */
      const openScene = (
        id: string,
        previousId: string,
        at: number,
        duration: number,
        clip: string | (() => string)
      ) => {
        const layer = q(`[data-hero-layer="${id}"]`);
        master.fromTo(layer, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.5 }, at);
        master.fromTo(
          layer,
          { clipPath: clip },
          { clipPath: FULL, duration, ease: 'power2.inOut' },
          at
        );
        master.set(q(`[data-hero-layer="${previousId}"]`), { autoAlpha: 0 }, at + duration);
      };

      const moveCamera = (
        id: string,
        at: number,
        duration: number,
        from: { scale: number; xPercent?: number; yPercent?: number },
        to: { scale: number; xPercent?: number; yPercent?: number },
        ease = 'power1.inOut'
      ) =>
        master.fromTo(
          q(`[data-hero-camera="${id}"]`),
          { ...from, xPercent: drift(from.xPercent ?? 0), x: panX(id, 0) },
          { ...to, xPercent: drift(to.xPercent ?? 0), x: panX(id, 1), duration, ease },
          at
        );

      const showCopy = (id: string, inAt: number, outAt: number) => {
        const copy = q(`[data-hero-copy="${id}"]`);
        master.fromTo(copy, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, inAt);
        master.fromTo(
          q(`[data-hero-line="${id}"]`),
          { yPercent: 108 },
          { yPercent: 0, duration: 4.5, stagger: 0.9, ease: 'power3.out' },
          inAt
        );
        master.fromTo(
          q(`[data-hero-stagger="${id}"]`),
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 3.5, stagger: 0.7, ease: 'power2.out' },
          inAt + 1
        );
        master.to(copy, { autoAlpha: 0, y: -20, duration: 4, ease: 'power2.in' }, outAt);
      };

      // SCENE 01 (0 -> 15): slow push toward the carved doorway
      moveCamera('scene-01-arrival', 0, 18, { scale: 1 }, { scale: 1.24, yPercent: -2.2 });
      master.to(
        q('[data-hero-copy="scene-01-arrival"]'),
        { autoAlpha: 0, y: -24, duration: 5.5, ease: 'power2.in' },
        8.5
      );

      // SCENE 02 (13 -> 32): the doorway opens into the courtyard
      openScene('scene-02-courtyard', 'scene-01-arrival', 13, 12, doorway);
      moveCamera(
        'scene-02-courtyard',
        14,
        19,
        { scale: 1.1, yPercent: 2 },
        { scale: 1, yPercent: 0 },
        'power1.out'
      );
      showCopy('scene-02-courtyard', 20, 28.5);

      // SCENE 03 (30 -> 48): curtain reveal into the Patan bedroom, bed first, then the window
      openScene('scene-03-heritage-room', 'scene-02-courtyard', 30.5, 9, FROM_RIGHT);
      moveCamera(
        'scene-03-heritage-room',
        30.5,
        18,
        { scale: 1.04 },
        { scale: 1.13, xPercent: -1.8 },
        'power1.out'
      );
      showCopy('scene-03-heritage-room', 36, 43.5);

      // SCENE 04 (48 -> 68): signature match-cut, the Patan window becomes the Nagarjun window
      const frame = q('[data-match-cut-frame]');
      master.fromTo(
        frame,
        { autoAlpha: 0, scale: 1 },
        { autoAlpha: 0.9, duration: 2.5, ease: 'power2.out' },
        46.5
      );
      openScene('scene-04-match-cut', 'scene-03-heritage-room', 48.2, 11.5, matchWindow);
      master.to(frame, { autoAlpha: 0, scale: 1.45, duration: 7.5, ease: 'power2.in' }, 51.5);
      moveCamera(
        'scene-04-match-cut',
        48.2,
        20,
        { scale: 1.12, xPercent: 1.8 },
        { scale: 1.06, xPercent: -2.2 }
      );
      showCopy('scene-04-match-cut', 55.5, 63.5);

      // SCENE 05 (66 -> 85): glide through Nagarjun dining and kitchen
      openScene('scene-05-modern-apartment', 'scene-04-match-cut', 66.5, 8.5, FROM_RIGHT);
      moveCamera(
        'scene-05-modern-apartment',
        66.5,
        19,
        { scale: 1.1, xPercent: 2.4 },
        { scale: 1.05, xPercent: -1.8 }
      );
      showCopy('scene-05-modern-apartment', 72, 81);

      // SCENE 06 (84 -> 100): two-property finale; side by side, or stacked in portrait
      master.fromTo(q('[data-split-stage]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 2 }, 83.5);
      master.fromTo(
        q('[data-split-panel="patan"]'),
        { clipPath: 'inset(0% 100% 0% 0%)' },
        { clipPath: FULL, duration: 7, ease: 'power3.out' },
        84
      );
      master.fromTo(
        q('[data-split-panel="nagarjun"]'),
        { clipPath: FROM_RIGHT },
        { clipPath: FULL, duration: 7, ease: 'power3.out' },
        84
      );
      master.fromTo(
        q('[data-split-img]'),
        { scale: 1.12 },
        { scale: 1, duration: 11, ease: 'power2.out' },
        84
      );
      master.fromTo(
        q('[data-split-hairline]'),
        { scale: 0 },
        { scale: 1, duration: 5, ease: 'power2.out' },
        87
      );
      master.fromTo(
        q('[data-split-header]'),
        { opacity: 0, y: -18 },
        { opacity: 1, y: 0, duration: 4, ease: 'power3.out' },
        87.5
      );
      master.fromTo(
        q('[data-split-label]'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 4, stagger: 1, ease: 'power3.out' },
        88
      );
      master.fromTo(
        q('[data-split-footer]'),
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 4, ease: 'power3.out' },
        89
      );
      // Settled hold before the page moves on
      master.to({}, { duration: 6 }, 94);
    }, stage);

    return () => {
      scrollTriggerRef.current = null;
      broadcastHeroState(false);
      cleanup();
    };
  }, [reducedMotion, broadcastHeroState]);

  const handleJumpToScene = useCallback(
    (index: number) => {
      const st = scrollTriggerRef.current;
      const scene = HERO_SCENES[index];
      if (!st || !scene) return;
      // Land near the settled sweet spot inside the chosen scene's range
      const targetProgress =
        index === 0
          ? 0
          : index === HERO_SCENES.length - 1
            ? 0.98
            : scene.start + (scene.end - scene.start) * 0.56;
      const targetY = st.start + (st.end - st.start) * targetProgress;
      scrollToTarget(targetY);
    },
    []
  );

  const handleSkipIntro = useCallback(() => {
    trackEvent('hero_skip_intro', { from_scene: activeIndexRef.current + 1 });
    const bookingEl = document.getElementById('booking-bar');
    if (bookingEl) {
      scrollToTarget(bookingEl);
    } else if (scrollTriggerRef.current) {
      scrollToTarget(scrollTriggerRef.current.end + 12);
    }
  }, []);

  const openBookingModal = useCallback((propertySlug?: 'patan' | 'nagarjun') => {
    setBookingPropertySlug(propertySlug);
    setBookingModalOpen(true);
  }, []);

  const splitActive = activeIndex === 5;

  if (reducedMotion) {
    return (
      <>
        <HeroReducedMotion
          scenes={HERO_SCENES}
          language={language}
          headingOverrideLines={scene01OverrideLines}
          subheadingOverride={scene01Subheading}
          onOpenBookingModal={openBookingModal}
          onSkipIntro={handleSkipIntro}
        />
        <HeroBookingModal
          open={bookingModalOpen}
          defaultPropertySlug={bookingPropertySlug}
          onClose={() => setBookingModalOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      {/* Wrapper height sets the scroll length: 340 / 380 / 460 svh of travel for six scenes */}
      <div
        ref={wrapperRef}
        id="cinematic-hero"
        className="relative w-full bg-[#152620] h-[calc(100lvh+340svh)] sm:h-[calc(100lvh+380svh)] lg:h-[calc(100lvh+460svh)]"
      >
        <div
          ref={stageRef}
          className="sticky top-0 w-full h-lvh overflow-hidden bg-[#152620] text-[#F5F0E7]"
          role="region"
          aria-label="RANAS STAY cinematic introduction"
        >
          {/* Scenes 01 – 05 photography */}
          {HERO_SCENES.slice(0, 5).map((scene, idx) => (
            <HeroSceneLayer
              key={scene.id}
              scene={scene}
              language={language}
              zIndex={idx + 1}
              eager={idx === 0}
              loadMedia={idx === 0 || loadAllScenes}
            />
          ))}

          {/* Hairline frame bridging Scene 03 -> 04; same numbers as MATCH_CUT_WINDOW_INSET */}
          <div
            data-match-cut-frame
            aria-hidden="true"
            className="pointer-events-none invisible absolute z-[12] border border-[#C9A978]/85 top-[10%] right-[10%] bottom-[16%] left-[58%] portrait:top-[12%] portrait:right-[8%] portrait:bottom-[26%] portrait:left-[12%]"
          />

          {/* Scene 06 — two-property finale */}
          <div
            data-split-stage
            aria-hidden={!splitActive}
            className="invisible absolute inset-0 z-20 grid grid-cols-2 portrait:grid-cols-1 portrait:grid-rows-2 bg-[#152620]"
          >
            {SPLIT_FINALE_PANELS.map((panel, idx) => (
              <div
                key={panel.id}
                data-split-panel={panel.id}
                className="group relative h-full w-full overflow-hidden"
              >
                <div data-split-img={panel.id} className="absolute inset-0 w-full h-full">
                  {loadAllScenes && (
                    <SafeImage
                      src={panel.imageSrc}
                      alt={panel.alt[language]}
                      containerClassName="w-full h-full bg-[#152620]"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                      objectPosition={panel.focalPoint}
                      sizes="(orientation: portrait) 100vw, 90vh"
                    />
                  )}
                </div>

                <div
                  className="hero-panel-scrim absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Whole panel is the link. The lower portrait panel clears the booking button,
                    progress bar and (100lvh - 100svh) the phone's address bar. */}
                <Link
                  to={panel.ctaTo}
                  tabIndex={splitActive ? 0 : -1}
                  className={`relative z-10 flex flex-col justify-end h-full px-10 xl:px-14 pb-28 xl:pb-32 short:pb-28 portrait:px-6 sm:portrait:px-10 ${
                    idx === 0
                      ? 'portrait:pb-5 sm:portrait:pb-10'
                      : 'portrait:pb-[calc(100lvh-100svh+8.75rem)] sm:portrait:pb-[calc(100lvh-100svh+10rem)]'
                  }`}
                >
                  <div data-split-label className="space-y-2.5 portrait:space-y-1.5 max-w-md">
                    <p
                      className="text-[11px] tracking-[0.24em] uppercase"
                      style={{
                        color: panel.accentHex === '#A15E45' ? '#E4AB93' : '#C9A978',
                      }}
                    >
                      {panel.conceptSubtitle[language]}
                    </p>
                    <h3 className="font-serif text-[clamp(1.6rem,3vw,3.1rem)] sm:portrait:text-4xl leading-[1.05] text-[#F5F0E7] font-normal">
                      {panel.propertyLabel[language]}
                    </h3>
                    <p className="text-xs text-[#F5F0E7]/75 tracking-[0.06em] max-sm:hidden short:hidden">
                      {panel.locationNote[language]}
                    </p>
                    <div className="pt-2 portrait:pt-1">
                      <span className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] group-hover:text-[#C9A978]">
                        <span>{panel.ctaLabel[language]}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}

            {/* Hairline between the two properties: vertical, or horizontal when stacked */}
            <div
              data-split-hairline
              aria-hidden="true"
              className="pointer-events-none absolute z-20 bg-[#C9A978]/55 inset-y-0 left-1/2 w-px portrait:inset-y-auto portrait:top-1/2 portrait:inset-x-0 portrait:w-auto portrait:h-px"
            />

            <div className="absolute inset-x-0 top-0 h-svh z-30 pointer-events-none">
              <div
                data-split-header
                className="absolute top-24 xl:top-28 portrait:top-[84px] sm:portrait:top-28 short:top-[80px] inset-x-0 text-center px-6"
              >
                <p className="text-[11px] tracking-[0.28em] uppercase text-[#C9A978] mb-3 portrait:mb-1.5 sm:portrait:mb-3 short:hidden">
                  {HERO_SCENES[5].eyebrow[language]}
                </p>
                <h2 className="font-serif text-[clamp(1.75rem,4.6vw,4.5rem)] short:text-2xl leading-[1.05] text-[#F5F0E7] font-normal text-balance max-w-3xl mx-auto">
                  {HERO_SCENES[5].headingLines[language][0]}{' '}
                  <span className="italic">{HERO_SCENES[5].headingLines[language][1]}</span>
                </h2>
              </div>

              <div
                data-split-footer
                className="absolute bottom-[74px] short:bottom-[58px] inset-x-0 flex justify-center"
              >
                <button
                  type="button"
                  tabIndex={splitActive ? 0 : -1}
                  onClick={() => {
                    trackEvent('book_now_click', { location: 'hero_split_finale' });
                    openBookingModal();
                  }}
                  className="pointer-events-auto inline-flex items-center gap-2.5 min-h-[46px] bg-[#F5F0E7] text-[#152620] hover:bg-[#C9A978] hover:text-[#152620] transition-colors duration-300 px-8 py-3 text-[11px] tracking-[0.22em] uppercase cursor-pointer whitespace-nowrap"
                >
                  <span>{HERO_SCENES[5].ctaLabel?.[language] || 'Book Your Stay'}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Copy and progress live in the always-visible 100svh, not the 100lvh stage */}
          <div className="absolute inset-x-0 top-0 h-svh z-30 pointer-events-none">
            {HERO_SCENES.slice(0, 5).map((scene, idx) => (
              <HeroTypography
                key={`${scene.id}-copy`}
                scene={scene}
                language={language}
                isActive={activeIndex === idx}
                isFirstScene={idx === 0}
                headingOverrideLines={idx === 0 ? scene01OverrideLines : undefined}
                subheadingOverride={idx === 0 ? scene01Subheading : undefined}
                onOpenBookingModal={openBookingModal}
              />
            ))}

            <HeroProgress
              scenes={HERO_SCENES}
              activeIndex={activeIndex}
              progress={scrollProgress}
              language={language}
              onJumpToScene={handleJumpToScene}
              onSkipIntro={handleSkipIntro}
              progressLineRef={progressLineRef}
            />
          </div>
        </div>
      </div>

      {/* Accessible Quick-Booking Demonstration Dialog */}
      <HeroBookingModal
        open={bookingModalOpen}
        defaultPropertySlug={bookingPropertySlug}
        onClose={() => setBookingModalOpen(false)}
      />
    </>
  );
};
