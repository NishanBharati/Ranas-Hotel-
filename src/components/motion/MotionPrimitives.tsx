import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useRanas } from '../../context/RanasContext';
import { ScrollTrigger, SplitText, gsap, withMotionTier } from './motionSystem';

export function isReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Editorial image mask reveal: unclips and settles scale on scroll entry.
 * Scales the child wrapper, not the <img>, so CSS hover/press zoom on the image keeps working.
 */
interface RevealMaskProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const RevealMask: React.FC<RevealMaskProps> = ({ children, className = '', delay = 0 }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return withMotionTier(() => {
      const tl = gsap.timeline({
        delay,
        // Not `once: true`: that kills the trigger, and a kill while GSAP is refreshing another
        // trigger (masks inside a hidden layout enter immediately) crashes the page.
        scrollTrigger: { trigger: el, start: 'top 88%' },
      });
      tl.fromTo(
        el,
        { clipPath: 'inset(26% 7% 0% 7%)', opacity: 0.2 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 1.05,
          ease: 'power3.out',
          clearProps: 'opacity',
        }
      );
      if (el.firstElementChild) {
        tl.fromTo(
          el.firstElementChild,
          { scale: 1.14 },
          { scale: 1, duration: 1.3, ease: 'power3.out', clearProps: 'transform' },
          0
        );
      }
    }, el);
  }, [delay]);

  return (
    // clip-path hides the scaled child but still leaves it in the page's scrollable width
    <div ref={ref} className={`overflow-clip ${className}`}>
      {children}
    </div>
  );
};

/** Vertical parallax linked to scroll. `offset` is a percentage, scaled down on smaller screens. */
interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  offset?: number;
}

export const ParallaxFrame: React.FC<ParallaxFrameProps> = ({
  children,
  className = '',
  offset = 6,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return withMotionTier((tier) => {
      gsap.fromTo(
        el,
        { yPercent: -offset * tier.distance },
        {
          yPercent: offset * tier.distance,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: tier.scrub,
          },
        }
      );
    }, el);
  }, [offset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

/** Slow background push linked to scroll. Fills its (overflow-hidden, positioned) parent. */
export const ScrollZoom: React.FC<{
  children: React.ReactNode;
  from?: number;
  to?: number;
  /** ScrollTrigger start; heroes at the top of a page begin at 'top top' */
  start?: string;
}> = ({ children, from = 1.18, to = 1, start = 'top bottom' }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return withMotionTier((tier) => {
      gsap.fromTo(
        el,
        { scale: from },
        {
          scale: to,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement,
            start,
            end: 'bottom top',
            scrub: tier.scrub,
          },
        }
      );
    }, el);
  }, [from, to, start]);

  return (
    <div ref={ref} className="absolute inset-0">
      {children}
    </div>
  );
};

/**
 * Staggered text reveal. Animates `[data-reveal]` descendants (or the container itself), each as
 * it enters the viewport, so long stacked lists on phones still animate item by item.
 */
interface EditorialTextRevealProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
}

export const EditorialTextReveal: React.FC<EditorialTextRevealProps> = ({
  children,
  className = '',
  stagger = 0.08,
  y = 26,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return withMotionTier(() => {
      const found = Array.from(el.querySelectorAll('[data-reveal]'));
      const targets = found.length > 0 ? found : [el];
      gsap.set(targets, { y, opacity: 0 });
      ScrollTrigger.batch(targets, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.85,
            stagger,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }),
      });
    }, el);
  }, [stagger, y]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};

interface LineRevealProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

const LineRevealInner: React.FC<LineRevealProps> = ({ children, as: Tag = 'h2', className }) => {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return withMotionTier(() => {
      const split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'reveal-line',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 115,
            duration: 1,
            stagger: 0.1,
            ease: 'power4.out',
            scrollTrigger: { trigger: el, start: 'top 90%' },
          }),
      });
      return () => split.revert();
    }, el);
  }, []);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
};

/** Heading whose lines rise out of a mask, re-split for each screen width. */
export const LineReveal: React.FC<LineRevealProps> = (props) => {
  const { language } = useRanas();
  // SplitText replaces the text nodes React knows about, so remount when the copy changes.
  return <LineRevealInner key={language} {...props} />;
};

/**
 * Fast route transition. Opacity only: a transform here would re-anchor the page's
 * position: fixed children (booking bar, dialogs) while it runs.
 */
export const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1, transition: { duration: 0.34, ease: [0.16, 1, 0.3, 1] } }}
    exit={{ opacity: 0, transition: { duration: 0.16 } }}
  >
    {children}
  </motion.div>
);

/** Subtle tactile micro-interaction wrapper for key CTAs. */
export const SubtleHoverLift: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    whileHover={{ y: -1.5 }}
    whileTap={{ scale: 0.97 }}
    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    className={`inline-block ${className}`}
  >
    {children}
  </motion.div>
);
