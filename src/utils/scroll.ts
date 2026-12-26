import { useEffect, useRef, type RefObject } from 'react';
import type Lenis from 'lenis';

declare global {
  interface Window {
    /** Present only on desktop pointers; touch devices use native scrolling */
    __ranasLenis?: Lenis;
  }
}

/** Animated scroll, through Lenis when it is running. */
export function scrollToTarget(target: number | HTMLElement) {
  if (window.__ranasLenis) {
    window.__ranasLenis.scrollTo(target, { duration: 1.05 });
  } else if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: 'smooth' });
  } else {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

/** Instant scroll, keeping Lenis' internal position in step. */
export function jumpTo(top: number) {
  const lenis = window.__ranasLenis;
  if (!lenis) {
    window.scrollTo(0, top);
    return;
  }
  lenis.resize(); // it still has the previous page's height and would clamp to that
  lenis.scrollTo(top, { immediate: true, force: true });
}

let locks = 0;

function lockScroll() {
  // Must be <html>: it sets overflow-x, so overflow on <body> no longer reaches the viewport.
  if (locks++ === 0) {
    document.documentElement.style.overflow = 'hidden';
    window.__ranasLenis?.stop();
  }
  return () => {
    if (--locks === 0) {
      document.documentElement.style.overflow = '';
      window.__ranasLenis?.start();
    }
  };
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, video[controls]';

/**
 * Shared behaviour for every modal surface: locks page scroll, moves focus in, keeps Tab inside
 * `ref`, closes on Escape, and returns focus to the opener.
 */
export function useDialog(open: boolean, ref: RefObject<HTMLElement | null>, onClose: () => void) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const unlock = lockScroll();
    const focusTimer = window.setTimeout(() => {
      if (ref.current?.contains(document.activeElement)) return;
      ref.current?.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
    }, 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab' || !ref.current) return;
      const items = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.getClientRects().length > 0
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const inside = ref.current.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
        e.preventDefault();
        first.focus();
      }
    };
    // Safari's Tab skips links, so focus can leave from an item the check above calls the middle
    const onFocusIn = (e: FocusEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return;
      ref.current.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('focusin', onFocusIn);
      unlock();
      opener?.focus?.({ preventScroll: true });
    };
  }, [open, ref]);
}
