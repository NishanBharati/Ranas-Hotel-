import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SESSION_KEY = 'ranas_stay_intro_seen_v1';

export const BrandIntro: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Proceed gracefully if sessionStorage is unavailable in restricted browsing contexts
      return;
    }

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="brand-intro"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', transition: { duration: 0.7, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#20382F] text-[#F5F0E7] pointer-events-auto"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="text-center px-6"
          >
            <div className="font-serif text-4xl md:text-6xl tracking-[0.18em] font-medium">
              RANAS STAY
            </div>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="h-px w-24 bg-[#B18B55] mx-auto my-4 origin-center"
            />
            <p className="text-xs tracking-[0.28em] uppercase text-[#F5F0E7]/80">
              Stay Different. Feel at Home.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
