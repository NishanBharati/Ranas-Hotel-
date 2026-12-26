import React from 'react';
import { HERO_SCRIM_GRADIENTS, type HeroSceneConfig } from '../../../data/heroScenes';
import type { Language } from '../../../types/hospitality';
import { SafeImage } from '../../common/SafeImage';
import { HeroSequenceCanvas } from './HeroSequenceCanvas';

interface HeroSceneLayerProps {
  scene: HeroSceneConfig;
  language: Language;
  zIndex: number;
  eager?: boolean;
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
  sequenceProgress = 0,
  className = '',
}) => {
  return (
    <div
      data-hero-layer={scene.id}
      style={{ zIndex }}
      className={`absolute inset-0 w-full h-full overflow-hidden pointer-events-none will-change-[clip-path,opacity] ${className}`}
    >
      <div
        data-hero-camera={scene.id}
        style={{
          transformOrigin: scene.transformOrigin || scene.focalPoint,
        }}
        className="w-full h-full will-change-transform"
      >
        <SafeImage
          src={scene.imageSrc}
          alt={scene.alt[language]}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'low'}
          containerClassName="w-full h-full bg-[#152620]"
          className="w-full h-full object-cover"
          objectPosition={scene.focalPoint}
        />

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
        className="absolute inset-0 pointer-events-none"
        style={{ background: HERO_SCRIM_GRADIENTS[scene.scrimVariant] }}
        aria-hidden="true"
      />
    </div>
  );
};
