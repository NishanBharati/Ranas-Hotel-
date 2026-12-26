import React, { useEffect, useRef, useState } from 'react';
import type { HeroImageSequenceConfig } from '../../../data/heroScenes';

interface HeroSequenceCanvasProps {
  config: HeroImageSequenceConfig;
  /** Normalized progress within this scene (0 -> 1) */
  progress: number;
  className?: string;
}

/**
 * Optional Canvas-based image sequence renderer for future rendered walkthrough frames.
 * Maps scroll progress directly to a frame index with progressive preloading, device pixel ratio
 * scaling, cover-fit math, and silent fallback so callers can always display a static image behind it.
 */
export const HeroSequenceCanvas: React.FC<HeroSequenceCanvasProps> = ({
  config,
  progress,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<Map<number, HTMLImageElement>>(new Map());
  const [hasFirstFrame, setHasFirstFrame] = useState(false);

  const startIndex = config.startIndex ?? 1;
  const padLength = config.padLength ?? 4;
  const eagerFrames = config.eagerFrames ?? 12;

  useEffect(() => {
    let cancelled = false;
    const cache = framesRef.current;

    const loadFrame = (idx: number) => {
      if (cache.has(idx)) return Promise.resolve();
      const num = String(startIndex + idx).padStart(padLength, '0');
      const src = config.frameUrlTemplate.replace('{index}', num);
      return new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (!cancelled) {
            cache.set(idx, img);
            if (idx === 0) setHasFirstFrame(true);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = src;
      });
    };

    const run = async () => {
      // Load initial essential frames first
      const eagerCount = Math.min(eagerFrames, config.frameCount);
      await Promise.all(Array.from({ length: eagerCount }, (_, i) => loadFrame(i)));

      // Progressively load remaining frames in small chunks to avoid memory spikes
      for (let i = eagerCount; i < config.frameCount && !cancelled; i += 4) {
        const batch: Promise<void>[] = [];
        for (let j = i; j < Math.min(i + 4, config.frameCount); j += 1) {
          batch.push(loadFrame(j));
        }
        await Promise.all(batch);
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [config.frameCount, config.frameUrlTemplate, eagerFrames, padLength, startIndex]);

  useEffect(() => {
    if (!hasFirstFrame) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    const clamped = Math.max(0, Math.min(1, progress));
    const targetIdx = Math.round(clamped * Math.max(0, config.frameCount - 1));

    // Find closest already-loaded frame so scrolling never shows a blank flash
    let img = framesRef.current.get(targetIdx);
    if (!img) {
      for (let offset = 1; offset < config.frameCount; offset += 1) {
        const prev = framesRef.current.get(targetIdx - offset);
        if (prev) {
          img = prev;
          break;
        }
        const next = framesRef.current.get(targetIdx + offset);
        if (next) {
          img = next;
          break;
        }
      }
    }
    if (!img || !img.naturalWidth || !img.naturalHeight) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = width / height;
    let drawW = width;
    let drawH = height;
    let drawX = 0;
    let drawY = 0;

    if (imgRatio > boxRatio) {
      drawW = height * imgRatio;
      drawX = (width - drawW) / 2;
    } else {
      drawH = width / imgRatio;
      drawY = (height - drawH) / 2;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }, [hasFirstFrame, progress, config.frameCount]);

  if (!hasFirstFrame) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
};
