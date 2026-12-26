import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { MediaAsset, Language } from '../../types/hospitality';
import { SafeImage } from './SafeImage';

interface LightboxProps {
  items: MediaAsset[];
  activeIndex: number | null;
  language: Language;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
  conceptLabel: string;
}

export const Lightbox: React.FC<LightboxProps> = ({
  items,
  activeIndex,
  language,
  onClose,
  onChangeIndex,
  conceptLabel,
}) => {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const activeItem = isOpen ? items[activeIndex] : null;
  const touchStartX = useRef<number | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && activeIndex !== null) {
        onChangeIndex((activeIndex + 1) % items.length);
      }
      if (e.key === 'ArrowLeft' && activeIndex !== null) {
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
      prevFocusRef.current?.focus?.();
    };
  }, [isOpen, activeIndex, items.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {isOpen && activeItem && activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[90] bg-[#152620]/96 flex flex-col justify-between p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-8 text-[#F5F0E7]"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title[language]}
          onClick={onClose}
        >
          <div className="flex items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
            <div
              aria-live="polite"
              className="text-xs tracking-[0.18em] uppercase text-[#F5F0E7]/70 tabular-nums"
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              {activeItem.isConceptPlaceholder ? ` · ${conceptLabel}` : ''}
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center border border-[#F5F0E7]/25 hover:border-[#B18B55] hover:text-[#B18B55] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="relative flex-1 flex items-center justify-center my-4 min-h-0"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || items.length <= 1) return;
              const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) > 48) {
                if (delta < 0) onChangeIndex((activeIndex + 1) % items.length);
                else onChangeIndex((activeIndex - 1 + items.length) % items.length);
              }
            }}
          >
            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous image"
                className="hidden sm:flex absolute left-0 z-10 p-3 border border-[#F5F0E7]/25 bg-[#152620]/70 hover:border-[#B18B55] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <motion.div
              key={activeItem.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="max-w-5xl w-full max-h-[70vh] flex items-center justify-center"
            >
              {activeItem.type === 'video' ? (
                <video
                  src={activeItem.url}
                  poster={activeItem.posterUrl}
                  controls
                  className="max-h-[70vh] max-w-full"
                />
              ) : (
                <SafeImage
                  src={activeItem.url}
                  alt={activeItem.alt[language]}
                  loading="eager"
                  containerClassName="max-h-[70vh] w-full flex items-center justify-center"
                  className="max-h-[70vh] w-auto object-contain mx-auto"
                />
              )}
            </motion.div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                aria-label="Next image"
                className="hidden sm:flex absolute right-0 z-10 p-3 border border-[#F5F0E7]/25 bg-[#152620]/70 hover:border-[#B18B55] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 max-w-5xl mx-auto w-full" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="font-serif text-2xl md:text-3xl">{activeItem.title[language]}</h3>
              <p className="text-sm text-[#F5F0E7]/75 mt-1">{activeItem.caption[language]}</p>
            </div>
            {items.length > 1 && (
              <div className="flex sm:hidden items-center gap-3 w-full">
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex - 1 + items.length) % items.length)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 border border-[#F5F0E7]/30 text-xs uppercase tracking-wider"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => onChangeIndex((activeIndex + 1) % items.length)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 border border-[#F5F0E7]/30 text-xs uppercase tracking-wider"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
