import React from 'react';
import { CinematicHero } from './hero/CinematicHero';

/**
 * Homepage Hero entry point — delegates to the modular 6-scene pinned
 * CinematicHero experience (`src/components/home/hero/`).
 */
export const HeroSection: React.FC = () => {
  return <CinematicHero />;
};
