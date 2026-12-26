import React from 'react';
import {
  HERO_SCRIM_GRADIENTS,
  HERO_SCRIM_PORTRAIT,
  type HeroSceneConfig,
} from '../../../data/heroScenes';
import type { Language } from '../../../types/hospitality';
import { SafeImage } from '../../common/SafeImage';
import { HeroSequenceCanvas } from './HeroSequenceCanvas';

interface HeroSceneLayerProps {
  scene: HeroSceneConfig;
  language: Language;
  zIndex: number;
  eager?: boolean;
  /** Holds back the photo until the browser is free to fetch it */
  loadMedia: boolean;
  sequenceProgress?: number;
  className?: string;
}

/**
 * Single photographic (or future video / frame-sequence) layer within the pinned cinematic hero.
 * Outer node receives GSAP clip-path/opacity transitions; inner media node receives camera scale/pan
 * so compositor layers stay isolated and silky smooth.
 */
export const HeroSceneLayer: React.FC<HeroSceneLayerProps> = ({
  scene,
  language,
  zIndex,
  eager = false,
  loadMedia,
  sequenceProgress = 0,
  className = '',
}) => {
  return (
    <div
      data-hero-layer={scene.id}
      style={{ zIndex }}
      className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none ${className}`}
    >
      <div
        data-hero-camera={scene.id}
        style={{
          transformOrigin: scene.transformOrigin || scene.focalPoint,
        }}
        // Portrait: the camera is as wide as the uncropped photo so it can pan across it
        className="absolute inset-y-0 left-0 h-full w-full portrait:w-auto portrait:min-w-full portrait:aspect-[1376/768]"
      >
        {loadMedia && (
          <SafeImage
            src={scene.imageSrc}
            alt={scene.alt[language]}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : 'low'}
            containerClassName="w-full h-full bg-[#152620]"
            className="w-full h-full object-cover"
            objectPosition={scene.focalPoint}
            sizes="max(100vw, 180vh)"
          />
        )}

        {scene.videoSrc && (
          <video
            src={scene.videoSrc}
            muted
            playsInline
            preload="metadata"
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            style={{ objectPosition: scene.focalPoint }}
          />
        )}

        {scene.imageSequence && (
          <HeroSequenceCanvas config={scene.imageSequence} progress={sequenceProgress} />
        )}
      </div>

      {/* Measured atmospheric scrim preserving photographic luminosity while securing AA text contrast */}
      <div
        className="absolute inset-0 pointer-events-none portrait:hidden"
        style={{ background: HERO_SCRIM_GRADIENTS[scene.scrimVariant] }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 pointer-events-none landscape:hidden"
        style={{ background: HERO_SCRIM_PORTRAIT }}
        aria-hidden="true"
      />
    </div>
  );
};
