import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

export { gsap, ScrollTrigger, SplitText };

/**
 * One place that decides how motion adapts per screen. Every tier animates: smaller screens get
 * shorter distances, never fewer effects. Touch input is deliberately not a factor; only
 * `prefers-reduced-motion` turns motion off.
 */
export interface MotionTier {
  name: 'mobile' | 'tablet' | 'desktop';
  /** Multiplier for parallax and drift distances */
  distance: number;
  /** Seconds a scrubbed animation takes to catch up; short on touch so it tracks the finger */
  scrub: number;
}

const TIERS: Record<MotionTier['name'], MotionTier> = {
  mobile: { name: 'mobile', distance: 0.6, scrub: 0.35 },
  tablet: { name: 'tablet', distance: 0.8, scrub: 0.5 },
  desktop: { name: 'desktop', distance: 1, scrub: 0.9 },
};

const MOTION_OK = '(prefers-reduced-motion: no-preference)';

/**
 * Runs `build` for the current tier, then reverts and rebuilds it when the tier changes.
 * Never runs for reduced-motion users. Returns the cleanup for useEffect.
 */
export function withMotionTier(
  build: (tier: MotionTier) => void | (() => void),
  scope?: Element | null
): () => void {
  const mm = gsap.matchMedia(scope ?? undefined);
  mm.add(
    {
      mobile: `(max-width: 639.98px) and ${MOTION_OK}`,
      tablet: `(min-width: 640px) and (max-width: 1023.98px) and ${MOTION_OK}`,
      desktop: `(min-width: 1024px) and ${MOTION_OK}`,
    },
    (context) => {
      const active = context.conditions as Record<MotionTier['name'], boolean>;
      const name = active.desktop ? 'desktop' : active.tablet ? 'tablet' : 'mobile';
      return build(TIERS[name]);
    }
  );
  return () => mm.revert();
}
