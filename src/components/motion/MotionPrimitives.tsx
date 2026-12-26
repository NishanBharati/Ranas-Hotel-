import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Editorial image mask reveal: subtly unclips vertically and settles scale from 1.07 -> 1
 * on scroll entry. Uses compositor-friendly clip-path + transform only.
 */
interface RevealMaskProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
}

export const RevealMask: React.FC<RevealMaskProps> = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (isReducedMotion() || !el || el.getClientRects().length === 0) return;

    const initialClip =
      direction === 'left'
        ? 'inset(0% 100% 0% 0%)'
        : direction === 'right'
          ? 'inset(0% 0% 0% 100%)'
          : 'inset(10% 0% 0% 0%)';

    const ctx = gsap.context(() => {
      const inner = el.querySelector('img');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
        delay,
      });

      tl.fromTo(
        el,
        { clipPath: initialClip, opacity: 0.25 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
        }
      );

      if (inner) {
        tl.fromTo(
          inner,
          { scale: 1.08 },
          { scale: 1, duration: 1.25, ease: 'power3.out' },
          0
        );
      }
    }, ref);

    return () => ctx.revert();
  }, [delay, direction]);

  return (
    <div ref={ref} className={`will-change-[clip-path,opacity] ${className}`}>
      {children}
    </div>
  );
};

/**
 * Layered desktop parallax wrapper driven purely by ScrollTrigger transform scrub.
 * Disabled on mobile/touch widths and when prefers-reduced-motion is active.
 */
interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  offset?: number; // vertical shift percentage (-/+ e.g. 6)
}

export const ParallaxFrame: React.FC<ParallaxFrameProps> = ({
  children,
  className = '',
  offset = 6,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (isReducedMotion() || !el) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      if (el.getClientRects().length === 0) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { yPercent: -offset },
          {
            yPercent: offset,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }, ref);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [offset]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
};

/**
 * Staggered editorial text reveal for headings, paragraphs, and ledger lists.
 * Animates child elements with `[data-reveal]` or the container itself.
 */
interface EditorialTextRevealProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
  delay?: number;
}

export const EditorialTextReveal: React.FC<EditorialTextRevealProps> = ({
  children,
  className = '',
  stagger = 0.08,
  y = 22,
  delay = 0,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (isReducedMotion() || !el || el.getClientRects().length === 0) return;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll('[data-reveal]');
      const els = targets.length > 0 ? Array.from(targets) : [el];
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
        delay,
      });
      tl.fromTo(
        els,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [stagger, y, delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

/**
 * Fast, non-blocking Motion page transition between routes.
 */
export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <motion.div
      initial={isReducedMotion() ? { opacity: 1 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={isReducedMotion() ? { opacity: 1 } : { opacity: 0, y: -6 }}
      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
};

/**
 * Subtle tactile micro-interaction wrapper for key CTAs (pointer devices only).
 */
export const SubtleHoverLift: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    whileHover={isReducedMotion() ? undefined : { y: -1.5 }}
    whileTap={isReducedMotion() ? undefined : { scale: 0.985 }}
    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    className={`inline-block ${className}`}
  >
    {children}
  </motion.div>
);
