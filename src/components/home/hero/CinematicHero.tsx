import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useRanas } from '../../../context/RanasContext';
import {
  DOORWAY_PORTAL_INSET,
  HERO_PIN_SCROLL_PERCENT,
  HERO_SCENES,
  MATCH_CUT_WINDOW_INSET,
  SPLIT_FINALE_PANELS,
} from '../../../data/heroScenes';
import { SafeImage } from '../../common/SafeImage';
import { isReducedMotion } from '../../motion/MotionPrimitives';
import { trackEvent } from '../../../services/seo';
import { HeroSceneLayer } from './HeroSceneLayer';
import { HeroTypography } from './HeroTypography';
import { HeroProgress } from './HeroProgress';
import { HeroBookingModal } from './HeroBookingCTA';
import { HeroMobileFallback } from './HeroMobileFallback';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __ranasLenis?: {
      scrollTo: (target: number | string | HTMLElement, options?: { duration?: number; offset?: number }) => void;
    };
  }
}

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
 * Desktop (>= 1024px, non-reduced-motion):
 *   Single pinned 100svh viewport driven by ONE master GSAP ScrollTrigger timeline spanning
 *   HERO_PIN_SCROLL_PERCENT (~460vh of travel). Reverse scrolling naturally reverses every
 *   doorway mask, match-cut window reveal, camera push, and typography transition.
 *
 * Mobile / Tablet / Reduced-motion:
 *   Clean vertical editorial sequence (`HeroMobileFallback`) with zero scroll trapping.
 */
export const CinematicHero: React.FC = () => {
  const { data, language } = useRanas();

  const desktopWrapperRef = useRef<HTMLDivElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef(0);
  const hasScrolledRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingPropertySlug, setBookingPropertySlug] = useState<'patan' | 'nagarjun' | undefined>(
    undefined
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => isReducedMotion());
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );

  // Respect live OS reduced-motion and desktop breakpoint changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const onMotionChange = () => setReducedMotion(motionMq.matches);
    const onDesktopChange = () => setIsDesktop(desktopMq.matches);
    motionMq.addEventListener?.('change', onMotionChange);
    desktopMq.addEventListener?.('change', onDesktopChange);
    return () => {
      motionMq.removeEventListener?.('change', onMotionChange);
      desktopMq.removeEventListener?.('change', onDesktopChange);
    };
  }, []);

  // Progressive background preloading for Scenes 02-06 so scrubbing never flashes blank frames
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const preloads: HTMLImageElement[] = [];
    const timer = window.setTimeout(() => {
      HERO_SCENES.slice(1).forEach((scene) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = scene.imageSrc;
        preloads.push(img);
      });
    }, 250);
    return () => {
      window.clearTimeout(timer);
      preloads.length = 0;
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

  // Single master GSAP ScrollTrigger timeline for desktop pinned cinematic storytelling
  useEffect(() => {
    if (reducedMotion || !isDesktop || !pinStageRef.current || !desktopWrapperRef.current) {
      broadcastHeroState(false);
      return;
    }

    const stageEl = pinStageRef.current;
    if (stageEl.getClientRects().length === 0) return;

    const ctx = gsap.context(() => {
      const stage = stageEl;

        const s1Layer = stage.querySelector('[data-hero-layer="scene-01-arrival"]');
        const s1Cam = stage.querySelector('[data-hero-camera="scene-01-arrival"]');
        const s1Copy = stage.querySelector('[data-hero-copy="scene-01-arrival"]');

        const s2Layer = stage.querySelector('[data-hero-layer="scene-02-courtyard"]');
        const s2Cam = stage.querySelector('[data-hero-camera="scene-02-courtyard"]');
        const s2Copy = stage.querySelector('[data-hero-copy="scene-02-courtyard"]');
        const s2Lines = stage.querySelectorAll('[data-hero-line="scene-02-courtyard"]');
        const s2Stagger = stage.querySelectorAll('[data-hero-stagger="scene-02-courtyard"]');

        const s3Layer = stage.querySelector('[data-hero-layer="scene-03-heritage-room"]');
        const s3Cam = stage.querySelector('[data-hero-camera="scene-03-heritage-room"]');
        const s3Copy = stage.querySelector('[data-hero-copy="scene-03-heritage-room"]');
        const s3Lines = stage.querySelectorAll('[data-hero-line="scene-03-heritage-room"]');
        const s3Stagger = stage.querySelectorAll('[data-hero-stagger="scene-03-heritage-room"]');

        const s4Layer = stage.querySelector('[data-hero-layer="scene-04-match-cut"]');
        const s4Cam = stage.querySelector('[data-hero-camera="scene-04-match-cut"]');
        const s4Copy = stage.querySelector('[data-hero-copy="scene-04-match-cut"]');
        const s4Lines = stage.querySelectorAll('[data-hero-line="scene-04-match-cut"]');
        const s4Stagger = stage.querySelectorAll('[data-hero-stagger="scene-04-match-cut"]');
        const matchFrame = stage.querySelector('[data-match-cut-frame]');

        const s5Layer = stage.querySelector('[data-hero-layer="scene-05-modern-apartment"]');
        const s5Cam = stage.querySelector('[data-hero-camera="scene-05-modern-apartment"]');
        const s5Copy = stage.querySelector('[data-hero-copy="scene-05-modern-apartment"]');
        const s5Lines = stage.querySelectorAll('[data-hero-line="scene-05-modern-apartment"]');
        const s5Stagger = stage.querySelectorAll('[data-hero-stagger="scene-05-modern-apartment"]');

        const splitStage = stage.querySelector('[data-split-stage]');
        const splitLeft = stage.querySelector('[data-split-panel="patan"]');
        const splitLeftImg = stage.querySelector('[data-split-img="patan"]');
        const splitRight = stage.querySelector('[data-split-panel="nagarjun"]');
        const splitRightImg = stage.querySelector('[data-split-img="nagarjun"]');
        const splitHairline = stage.querySelector('[data-split-hairline]');
        const splitHeader = stage.querySelector('[data-split-header]');
        const splitFooter = stage.querySelector('[data-split-footer]');
        const splitLabels = stage.querySelectorAll('[data-split-label]');

        // Initial deterministic resting states (Scene 01 fully visible immediately!)
        gsap.set(s1Layer, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });
        gsap.set(s1Cam, { scale: 1.0, xPercent: 0, yPercent: 0 });
        gsap.set(s1Copy, { opacity: 1, y: 0 });

        // Scenes 02-05 pre-staged cleanly behind clip-paths
        gsap.set(s2Layer, { opacity: 0, clipPath: DOORWAY_PORTAL_INSET.collapsed });
        gsap.set(s2Cam, { scale: 1.1, yPercent: 2 });
        gsap.set(s2Copy, { opacity: 0 });
        gsap.set(s2Lines, { yPercent: 108 });
        gsap.set(s2Stagger, { opacity: 0, y: 14 });

        gsap.set(s3Layer, { opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' });
        gsap.set(s3Cam, { scale: 1.04, xPercent: 0 });
        gsap.set(s3Copy, { opacity: 0 });
        gsap.set(s3Lines, { yPercent: 108 });
        gsap.set(s3Stagger, { opacity: 0, y: 14 });

        gsap.set(s4Layer, { opacity: 0, clipPath: MATCH_CUT_WINDOW_INSET.collapsed });
        gsap.set(s4Cam, { scale: 1.1, xPercent: 1.8 });
        gsap.set(s4Copy, { opacity: 0 });
        gsap.set(s4Lines, { yPercent: 108 });
        gsap.set(s4Stagger, { opacity: 0, y: 14 });
        gsap.set(matchFrame, { opacity: 0, scale: 1 });

        gsap.set(s5Layer, { opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' });
        gsap.set(s5Cam, { scale: 1.08, xPercent: 2.4 });
        gsap.set(s5Copy, { opacity: 0 });
        gsap.set(s5Lines, { yPercent: 108 });
        gsap.set(s5Stagger, { opacity: 0, y: 14 });

        gsap.set(splitStage, { opacity: 0 });
        gsap.set(splitLeft, { clipPath: 'inset(0% 100% 0% 0%)' });
        gsap.set(splitRight, { clipPath: 'inset(0% 0% 0% 100%)' });
        gsap.set([splitLeftImg, splitRightImg], { scale: 1.1 });
        gsap.set(splitHairline, { scaleY: 0, transformOrigin: 'center center' });
        gsap.set(splitHeader, { opacity: 0, y: -18 });
        gsap.set(splitFooter, { opacity: 0, y: 18 });
        gsap.set(splitLabels, { opacity: 0, y: 16 });

        // Gentle opening arrival motion on inner <img> (isolated from scrubbed s1Cam wrapper)
        const s1Img = stage.querySelector('[data-hero-layer="scene-01-arrival"] img');
        if (s1Img) {
          gsap.fromTo(
            s1Img,
            { scale: 1.07 },
            { scale: 1.0, duration: 1.25, ease: 'power3.out' }
          );
        }
        gsap.fromTo(
          '[data-hero-line="scene-01-arrival"]',
          { yPercent: 28, opacity: 0.72 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power4.out',
            clearProps: 'opacity,transform',
          }
        );

        // ONE MASTER TIMELINE (duration 100 units == 0%..100% scroll progress)
        const master = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: stage,
            start: 'top top',
            end: `+=${HERO_PIN_SCROLL_PERCENT}%`,
            pin: true,
            scrub: 0.95,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => broadcastHeroState(true),
            onEnterBack: () => broadcastHeroState(true),
            onLeave: () => broadcastHeroState(false),
            onLeaveBack: () => broadcastHeroState(true),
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
              const crossed = hasScrolledRef.current !== (p > 0.035);
              if (crossed) {
                hasScrolledRef.current = p > 0.035;
                setScrollProgress(p);
              }
            },
          },
        });

        scrollTriggerRef.current = master.scrollTrigger ?? null;
        broadcastHeroState(true);

        // ── SCENE 01 (0 -> 15): Slow forward camera push toward carved doorway ──
        master.to(s1Cam, { scale: 1.24, yPercent: -2.2, duration: 18, ease: 'power1.inOut' }, 0);
        master.to(s1Copy, { opacity: 0, y: -24, duration: 5.5, ease: 'power2.in' }, 10.5);

        // ── SCENE 02 (14 -> 32): Doorway portal mask opens directly into courtyard ──
        master.to(s2Layer, { opacity: 1, duration: 3, ease: 'power1.out' }, 13);
        master.to(
          s2Layer,
          { clipPath: DOORWAY_PORTAL_INSET.expanded, duration: 12, ease: 'power2.inOut' },
          13
        );
        master.to(s2Cam, { scale: 1.0, yPercent: 0, duration: 19, ease: 'power1.out' }, 14);
        master.to(s2Copy, { opacity: 1, duration: 2 }, 20);
        master.to(s2Lines, { yPercent: 0, duration: 4.5, stagger: 0.9, ease: 'power3.out' }, 20);
        master.to(
          s2Stagger,
          { opacity: 1, y: 0, duration: 3.5, stagger: 0.7, ease: 'power2.out' },
          21
        );
        master.to(s2Copy, { opacity: 0, y: -20, duration: 4, ease: 'power2.in' }, 28.5);

        // ── SCENE 03 (31 -> 48): Directional curtain reveal into Patan bedroom ──
        master.to(s3Layer, { opacity: 1, duration: 2.5 }, 30.5);
        master.to(
          s3Layer,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 9, ease: 'power2.inOut' },
          30.5
        );
        master.to(s3Cam, { scale: 1.13, xPercent: -1.8, duration: 19, ease: 'power1.inOut' }, 30.5);
        master.to(s3Copy, { opacity: 1, duration: 2 }, 36);
        master.to(s3Lines, { yPercent: 0, duration: 4.5, stagger: 0.9, ease: 'power3.out' }, 36);
        master.to(
          s3Stagger,
          { opacity: 1, y: 0, duration: 3.5, stagger: 0.7, ease: 'power2.out' },
          37
        );
        master.to(s3Copy, { opacity: 0, y: -20, duration: 4, ease: 'power2.in' }, 44.5);

        // ── SCENE 04 (48 -> 68): SIGNATURE WINDOW MATCH-CUT (Patan -> Nagarjun) ──
        master.to(matchFrame, { opacity: 0.9, duration: 2.5, ease: 'power2.out' }, 47.5);
        master.to(s4Layer, { opacity: 1, duration: 2.5, ease: 'power1.out' }, 47.8);
        master.to(
          s4Layer,
          { clipPath: MATCH_CUT_WINDOW_INSET.expanded, duration: 11.5, ease: 'power2.inOut' },
          48.2
        );
        master.to(
          matchFrame,
          { opacity: 0, scale: 1.45, duration: 7.5, ease: 'power2.in' },
          51.5
        );
        master.to(s4Cam, { scale: 1.02, xPercent: -2.2, duration: 20, ease: 'power1.out' }, 48.2);
        master.to(s4Copy, { opacity: 1, duration: 2 }, 55.5);
        master.to(s4Lines, { yPercent: 0, duration: 4.5, stagger: 0.9, ease: 'power3.out' }, 55.5);
        master.to(
          s4Stagger,
          { opacity: 1, y: 0, duration: 3.5, stagger: 0.7, ease: 'power2.out' },
          56.5
        );
        master.to(s4Copy, { opacity: 0, y: -20, duration: 4, ease: 'power2.in' }, 64);

        // ── SCENE 05 (67 -> 85): Smooth glide into Nagarjun dining & kitchen ──
        master.to(s5Layer, { opacity: 1, duration: 2.5 }, 66.5);
        master.to(
          s5Layer,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 8.5, ease: 'power2.inOut' },
          66.5
        );
        master.to(s5Cam, { scale: 1.0, xPercent: -1.8, duration: 19, ease: 'power1.out' }, 66.5);
        master.to(s5Copy, { opacity: 1, duration: 2 }, 72);
        master.to(s5Lines, { yPercent: 0, duration: 4.2, stagger: 0.85, ease: 'power3.out' }, 72);
        master.to(
          s5Stagger,
          { opacity: 1, y: 0, duration: 3.5, stagger: 0.65, ease: 'power2.out' },
          73
        );
        master.to(s5Copy, { opacity: 0, y: -18, duration: 3.8, ease: 'power2.in' }, 81.5);

        // ── SCENE 06 (84 -> 100): Dual-panel split-screen finale ──
        master.to(splitStage, { opacity: 1, duration: 2.5, ease: 'power1.out' }, 83.5);
        master.to(
          splitLeft,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 8.5, ease: 'power3.out' },
          84
        );
        master.to(
          splitRight,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 8.5, ease: 'power3.out' },
          84
        );
        master.to(
          [splitLeftImg, splitRightImg],
          { scale: 1.0, duration: 12, ease: 'power2.out' },
          84
        );
        master.to(splitHairline, { scaleY: 1, duration: 5.5, ease: 'power2.out' }, 88);
        master.to(splitHeader, { opacity: 1, y: 0, duration: 4.5, ease: 'power3.out' }, 89.5);
        master.to(
          splitLabels,
          { opacity: 1, y: 0, duration: 4.5, stagger: 1, ease: 'power3.out' },
          90
        );
        master.to(splitFooter, { opacity: 1, y: 0, duration: 4.5, ease: 'power3.out' }, 91.5);
        // Subtle settled hold from 96 -> 100 before unpinning cleanly into #booking-bar
        master.to({}, { duration: 4 }, 96);
      }, desktopWrapperRef);

    // Ensure ScrollTrigger recalculates cleanly after web fonts finish loading
    let alive = true;
    let rafId: number | null = null;
    document.fonts?.ready?.then(() => {
      if (alive) {
        rafId = window.requestAnimationFrame(() => {
          if (alive) ScrollTrigger.refresh();
        });
      }
    });

    return () => {
      alive = false;
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      scrollTriggerRef.current = null;
      broadcastHeroState(false);
      ctx.revert();
    };
  }, [reducedMotion, isDesktop, broadcastHeroState]);

  const scrollToTarget = useCallback((target: number | HTMLElement) => {
    if (window.__ranasLenis) {
      window.__ranasLenis.scrollTo(target, { duration: 1.05 });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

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
    [scrollToTarget]
  );

  const handleSkipIntro = useCallback(() => {
    trackEvent('hero_skip_intro', { from_scene: activeIndexRef.current + 1 });
    const bookingEl = document.getElementById('booking-bar');
    if (bookingEl) {
      scrollToTarget(bookingEl);
    } else if (scrollTriggerRef.current) {
      scrollToTarget(scrollTriggerRef.current.end + 12);
    }
  }, [scrollToTarget]);

  const openBookingModal = useCallback((propertySlug?: 'patan' | 'nagarjun') => {
    setBookingPropertySlug(propertySlug);
    setBookingModalOpen(true);
  }, []);

  const splitActive = activeIndex === 5;

  // Render clean accessible vertical sequence on mobile/tablet or reduced-motion
  if (reducedMotion || !isDesktop) {
    return (
      <>
        <HeroMobileFallback
          scenes={HERO_SCENES}
          language={language}
          headingOverrideLines={scene01OverrideLines}
          subheadingOverride={scene01Subheading}
          onOpenBookingModal={openBookingModal}
          onSkipIntro={handleSkipIntro}
          reducedMotionMode={reducedMotion}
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
      {/* Desktop Pinned Continuous 6-Scene Cinematic Hero (>= 1024px) */}
      <div
        ref={desktopWrapperRef}
        id="cinematic-hero"
        className="relative w-full bg-[#152620]"
      >
        <div
          ref={pinStageRef}
          className="relative w-full h-[100svh] overflow-hidden bg-[#152620] text-[#F5F0E7]"
          aria-label="RANAS STAY cinematic introduction"
        >
          {/* Layers 01 – 05 (Full-viewport continuous photographic sequence) */}
          {HERO_SCENES.slice(0, 5).map((scene, idx) => (
            <HeroSceneLayer
              key={scene.id}
              scene={scene}
              language={language}
              zIndex={idx + 1}
              eager={idx === 0}
            />
          ))}

          {/* Signature window match-cut hairline accent (briefly bridges Scene 03 -> 04) */}
          <div
            data-match-cut-frame
            aria-hidden="true"
            className="pointer-events-none absolute z-[12] border border-[#C9A978]/85 will-change-[transform,opacity]"
            style={{
              top: '10%',
              right: '10%',
              bottom: '16%',
              left: '58%',
              opacity: 0,
            }}
          />

          {/* Scene 06 — Dual-Panel Split-Screen Finale */}
          <div
            data-split-stage
            aria-hidden={!splitActive}
            className={`absolute inset-0 z-20 grid grid-cols-2 bg-[#152620] ${
              splitActive ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            style={{ opacity: 0 }}
          >
            {SPLIT_FINALE_PANELS.map((panel) => (
              <div
                key={panel.id}
                data-split-panel={panel.id}
                className="group relative h-full w-full overflow-hidden will-change-[clip-path]"
              >
                <div
                  data-split-img={panel.id}
                  className="absolute inset-0 w-full h-full will-change-transform"
                >
                  <SafeImage
                    src={panel.imageSrc}
                    alt={panel.alt[language]}
                    loading="lazy"
                    containerClassName="w-full h-full bg-[#152620]"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    objectPosition={panel.focalPoint}
                  />
                </div>

                {/* Panel contrast gradient */}
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-500 group-hover:opacity-90"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(15,24,20,0.68) 0%, rgba(15,24,20,0.18) 38%, rgba(15,24,20,0.42) 66%, rgba(15,24,20,0.88) 100%)',
                  }}
                  aria-hidden="true"
                />

                {/* Clickable entire panel region + crisp bottom label & CTA */}
                <Link
                  to={panel.ctaTo}
                  tabIndex={splitActive ? 0 : -1}
                  className="relative z-10 flex flex-col justify-end h-full px-10 xl:px-14 pb-28 xl:pb-32"
                >
                  <div data-split-label className="space-y-2.5 max-w-md">
                    <p
                      className="text-[11px] tracking-[0.24em] uppercase"
                      style={{
                        color: panel.accentHex === '#A15E45' ? '#E4AB93' : '#C9A978',
                      }}
                    >
                      {panel.conceptSubtitle[language]}
                    </p>
                    <h3 className="font-serif text-[clamp(2rem,3vw,3.1rem)] leading-[1.05] text-[#F5F0E7] font-normal">
                      {panel.propertyLabel[language]}
                    </h3>
                    <p className="text-xs text-[#F5F0E7]/75 tracking-[0.06em]">
                      {panel.locationNote[language]}
                    </p>
                    <div className="pt-2">
                      <span className="editorial-link text-[11px] tracking-[0.2em] uppercase text-[#F5F0E7] group-hover:text-[#C9A978]">
                        <span>{panel.ctaLabel[language]}</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </div>
            ))}

            {/* Razor-thin muted gold architectural center divider */}
            <div
              data-split-hairline
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-[#C9A978]/55 z-20 will-change-transform"
            />

            {/* Centered Editorial Finale Headline */}
            <div
              data-split-header
              className="pointer-events-none absolute top-24 xl:top-28 inset-x-0 z-30 text-center px-6"
            >
              <p className="text-[11px] tracking-[0.28em] uppercase text-[#C9A978] mb-3">
                {HERO_SCENES[5].eyebrow[language]}
              </p>
              <h2 className="font-serif text-[clamp(2.5rem,4.6vw,4.5rem)] leading-[1.02] text-[#F5F0E7] font-normal text-balance max-w-3xl mx-auto">
                {HERO_SCENES[5].headingLines[language][0]}{' '}
                <span className="italic">{HERO_SCENES[5].headingLines[language][1]}</span>
              </h2>
            </div>

            {/* Centered Primary Booking CTA above progress bar */}
            <div
              data-split-footer
              className="absolute bottom-[74px] left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
            >
              <button
                type="button"
                tabIndex={splitActive ? 0 : -1}
                onClick={() => {
                  trackEvent('book_now_click', { location: 'hero_split_finale' });
                  openBookingModal();
                }}
                className="inline-flex items-center gap-2.5 min-h-[46px] bg-[#F5F0E7] text-[#152620] hover:bg-[#C9A978] hover:text-[#152620] transition-colors duration-300 px-8 py-3 text-[11px] tracking-[0.22em] uppercase cursor-pointer whitespace-nowrap"
              >
                <span>{HERO_SCENES[5].ctaLabel?.[language] || 'Book Your Stay'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scenes 01 – 05 Editorial Typography Overlays */}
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

          {/* Persistent Luxury Progress Indicator + Skip Intro */}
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

      {/* Accessible Quick-Booking Demonstration Dialog */}
      <HeroBookingModal
        open={bookingModalOpen}
        defaultPropertySlug={bookingPropertySlug}
        onClose={() => setBookingModalOpen(false)}
      />
    </>
  );
};
