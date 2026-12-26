import type { Language, LocalizedText } from '../types/hospitality';

export interface HeroCameraTransform {
  scale: number;
  xPercent?: number;
  yPercent?: number;
}

export interface HeroImageSequenceConfig {
  /** Base folder or URL template, e.g. "/sequences/patan/frame_{index}.webp" */
  frameUrlTemplate: string;
  frameCount: number;
  startIndex?: number;
  padLength?: number;
  /** Number of initial frames to preload eagerly before progressive loading */
  eagerFrames?: number;
}

export interface HeroSceneConfig {
  id: string;
  indexLabel: string;
  propertyId?: 'prop-patan' | 'prop-nagarjun';
  propertySlug?: 'patan' | 'nagarjun';
  propertyLabel?: LocalizedText;
  imageSrc: string;
  mobileImageSrc?: string;
  videoSrc?: string;
  imageSequence?: HeroImageSequenceConfig;
  isConceptPlaceholder: boolean;
  alt: LocalizedText;
  eyebrow: LocalizedText;
  headingLines: Record<Language, string[]>;
  description: LocalizedText;
  facilities?: LocalizedText[];
  ctaLabel?: LocalizedText;
  ctaTo?: string;
  secondaryCtaLabel?: LocalizedText;
  secondaryCtaTo?: string;
  /** Normalized scroll range inside the master pinned timeline (0 -> 1) */
  start: number;
  end: number;
  /** CSS object-position focal point */
  focalPoint: string;
  mobileFocalPoint?: string;
  transformOrigin?: string;
  initialTransform: HeroCameraTransform;
  finalTransform: HeroCameraTransform;
  /** Subtle directional scrim preset to protect typography luminance without crushing imagery */
  scrimVariant: 'arrival' | 'courtyard' | 'room-left' | 'match-cut' | 'apartment' | 'split';
}

export interface SplitPanelConfig {
  id: 'patan' | 'nagarjun';
  propertyLabel: LocalizedText;
  conceptSubtitle: LocalizedText;
  locationNote: LocalizedText;
  ctaLabel: LocalizedText;
  ctaTo: string;
  imageSrc: string;
  focalPoint: string;
  alt: LocalizedText;
  accentHex: string;
}

/**
 * Centralized storyboard configuration for the 6-scene RANAS STAY cinematic hero.
 * All image paths use bundled concept visuals generated as a connected architectural sequence.
 * Replace `imageSrc` (or attach `imageSequence` / `videoSrc`) when verified client photography
 * or rendered walkthrough frames are ready.
 */
export const HERO_SCENES: HeroSceneConfig[] = [
  {
    id: 'scene-01-arrival',
    indexLabel: '01',
    propertyId: 'prop-patan',
    propertySlug: 'patan',
    propertyLabel: { en: 'Ranas Stay Patan', ne: 'रानाज स्टे पाटन' },
    imageSrc: '/src/assets/images/hero_s01_patan_arrival_1798251795351.jpg',
    isConceptPlaceholder: true,
    alt: {
      en: 'Concept architectural entrance of a traditional Newari red brick heritage house in Mangalbazar, Patan with carved dark wooden doorway opening toward sunlit courtyard',
      ne: 'मङ्गलबजार पाटनको परम्परागत नेवारी इँटाको घर र बुट्टेदार काठको मूल ढोकाको अवधारणात्मक दृश्य',
    },
    eyebrow: {
      en: 'Boutique Stays in Nepal',
      ne: 'नेपालका बुटिक निवासहरू',
    },
    headingLines: {
      en: ['Stay Different.', 'Feel at Home.'],
      ne: ['फरक बसाइ।', 'आफ्नै घरको आभास।'],
    },
    description: {
      en: 'Discover the timeless charm of Patan and the contemporary comfort of Kathmandu.',
      ne: 'पाटनको कालजयी सम्पदा र काठमाडौँको आधुनिक आरामको एकसाथ अनुभव गर्नुहोस्।',
    },
    ctaLabel: {
      en: 'Explore Our Stays',
      ne: 'हाम्रा निवास हेर्नुहोस्',
    },
    ctaTo: '/properties',
    secondaryCtaLabel: {
      en: 'Book Your Stay',
      ne: 'बसाइ बुक गर्नुहोस्',
    },
    secondaryCtaTo: '/booking',
    start: 0.0,
    end: 0.15,
    focalPoint: '50% 48%',
    mobileFocalPoint: '50% 46%',
    transformOrigin: '50% 56%',
    initialTransform: { scale: 1.08, xPercent: 0, yPercent: 0 },
    finalTransform: { scale: 1.24, xPercent: 0, yPercent: -2 },
    scrimVariant: 'arrival',
  },
  {
    id: 'scene-02-courtyard',
    indexLabel: '02',
    propertyId: 'prop-patan',
    propertySlug: 'patan',
    propertyLabel: { en: 'Ranas Stay Patan', ne: 'रानाज स्टे पाटन' },
    imageSrc: '/src/assets/images/hero_s02_patan_courtyard_1798251796047.jpg',
    isConceptPlaceholder: true,
    alt: {
      en: 'Concept view looking straight through the carved wooden doorway into a quiet sunlit Newari brick courtyard with overhanging balconies and brass water vessel',
      ne: 'बुट्टेदार ढोकाबाट देखिने घाम लागेको नेवारी इँटाको शान्त आँगनको अवधारणात्मक दृश्य',
    },
    eyebrow: {
      en: '01 — Ranas Stay Patan',
      ne: '०१ — रानाज स्टे पाटन',
    },
    headingLines: {
      en: ['Where history', 'feels like home.'],
      ne: ['जहाँ इतिहास', 'आफ्नै घर लाग्छ।'],
    },
    description: {
      en: 'Experience the warmth and timeless beauty of traditional Nepali living in Mangalbazar, near Patan Durbar Square.',
      ne: 'पाटन दरबार स्क्वायर नजिकै मङ्गलबजारमा परम्परागत नेपाली जीवनशैलीको न्यानोपन अनुभव गर्नुहोस्।',
    },
    start: 0.15,
    end: 0.32,
    focalPoint: '50% 50%',
    mobileFocalPoint: '50% 48%',
    transformOrigin: '50% 48%',
    initialTransform: { scale: 1.04, xPercent: 0, yPercent: 0 },
    finalTransform: { scale: 1.13, xPercent: 0, yPercent: -1.5 },
    scrimVariant: 'courtyard',
  },
  {
    id: 'scene-03-heritage-room',
    indexLabel: '03',
    propertyId: 'prop-patan',
    propertySlug: 'patan',
    propertyLabel: { en: 'Ranas Stay Patan', ne: 'रानाज स्टे पाटन' },
    imageSrc: '/src/assets/images/hero_s03_patan_bedroom_1798251796892.jpg',
    isConceptPlaceholder: true,
    alt: {
      en: 'Concept heritage bedroom with exposed terracotta brick wall, warm ivory linen bedding, and tall carved wooden lattice window casting morning sunlight',
      ne: 'इँटाको भित्ता, सुती ओछ्यान र बिहानको घाम पस्ने बुट्टेदार काठको झ्याल भएको सम्पदा शयनकक्ष',
    },
    eyebrow: {
      en: 'Rooted in Heritage',
      ne: 'सम्पदामा आधारित',
    },
    headingLines: {
      en: ['Wake up', 'within history.'],
      ne: ['इतिहासको काखमा', 'बिहानीको सुरुवात।'],
    },
    description: {
      en: 'Traditional charm. Thoughtful comfort. Authentic experiences inside a historic Newari house.',
      ne: 'परम्परागत सौन्दर्य, विचारशील आराम र प्रामाणिक नेपाली आतिथ्यको अनुभूति।',
    },
    ctaLabel: {
      en: 'Discover Patan',
      ne: 'पाटन अवलोकन',
    },
    ctaTo: '/properties/patan',
    start: 0.32,
    end: 0.48,
    focalPoint: '60% 48%',
    mobileFocalPoint: '65% 48%',
    transformOrigin: '72% 45%',
    initialTransform: { scale: 1.03, xPercent: 0, yPercent: 0 },
    finalTransform: { scale: 1.12, xPercent: -1.5, yPercent: 0 },
    scrimVariant: 'room-left',
  },
  {
    id: 'scene-04-match-cut',
    indexLabel: '04',
    propertyId: 'prop-nagarjun',
    propertySlug: 'nagarjun',
    propertyLabel: { en: 'Nagarjun Stay Kathmandu', ne: 'नागार्जुन स्टे काठमाडौँ' },
    imageSrc: '/src/assets/images/hero_s04_nagarjun_living_1798251797911.jpg',
    isConceptPlaceholder: true,
    alt: {
      en: 'Concept sunlit modern 2BHK apartment living room in Nagarjun with linen sofa, walnut coffee table, and tall black-framed window overlooking green forested hills',
      ne: 'हरियाली नागार्जुन डाँडातर्फ खुल्ने अग्लो कालो फ्रेमयुक्त झ्याल भएको आधुनिक २बीएचके बैठक कोठा',
    },
    eyebrow: {
      en: '02 — Nagarjun Stay Kathmandu',
      ne: '०२ — नागार्जुन स्टे काठमाडौँ',
    },
    headingLines: {
      en: ['A different kind', 'of comfort.'],
      ne: ['आरामको', 'नयाँ परिभाषा।'],
    },
    description: {
      en: 'Modern spaces in Nagarjun Ward 5 designed to make you feel calm, spacious and at home.',
      ne: 'शान्त, फराकिलो र घरजस्तै अनुभूति दिने नागार्जुन वडा नं. ५ का आधुनिक अपार्टमेन्टहरू।',
    },
    start: 0.48,
    end: 0.68,
    focalPoint: '62% 50%',
    mobileFocalPoint: '58% 48%',
    transformOrigin: '72% 46%',
    initialTransform: { scale: 1.08, xPercent: 1.5, yPercent: 0 },
    finalTransform: { scale: 1.02, xPercent: -2.2, yPercent: 0 },
    scrimVariant: 'match-cut',
  },
  {
    id: 'scene-05-modern-apartment',
    indexLabel: '05',
    propertyId: 'prop-nagarjun',
    propertySlug: 'nagarjun',
    propertyLabel: { en: 'Nagarjun Stay Kathmandu', ne: 'नागार्जुन स्टे काठमाडौँ' },
    imageSrc: '/src/assets/images/hero_s05_nagarjun_dining_1798251799249.jpg',
    isConceptPlaceholder: true,
    alt: {
      en: 'Concept open-plan contemporary 2BHK apartment living, walnut dining table, and furnished kitchen overlooking lush green Nagarjun hillsides',
      ne: 'बैठक, ओखर काठको डाइनिङ टेबल र पूर्ण सुसज्जित भान्सासहितको आधुनिक २बीएचके अपार्टमेन्ट',
    },
    eyebrow: {
      en: 'Space to Live. Room to Breathe.',
      ne: 'बस्नलाई फराकिलो। सास फेर्नलाई शान्त।',
    },
    headingLines: {
      en: ['More than', 'just a stay.'],
      ne: ['बसाइभन्दा', 'अझ धेरै।'],
    },
    description: {
      en: 'Three fully furnished modern 2BHK apartments for families, travelers and longer stays — with kitchen, AC, heating, sauna and treadmill.',
      ne: 'परिवार, यात्री र लामो बसाइका लागि भान्सा, एसी, हिटिङ, सौना र ट्रेडमिलसहित तीन आधुनिक २बीएचके अपार्टमेन्ट।',
    },
    facilities: [
      { en: 'Fully Furnished', ne: 'पूर्ण सुसज्जित' },
      { en: 'Modern Comfort', ne: 'आधुनिक आराम' },
      { en: 'Family & Long Stays', ne: 'परिवार र लामो बसाइ' },
    ],
    ctaLabel: {
      en: 'Discover Nagarjun',
      ne: 'नागार्जुन अवलोकन',
    },
    ctaTo: '/properties/nagarjun',
    start: 0.68,
    end: 0.85,
    focalPoint: '56% 52%',
    mobileFocalPoint: '52% 52%',
    transformOrigin: '50% 50%',
    initialTransform: { scale: 1.07, xPercent: 2.2, yPercent: 0 },
    finalTransform: { scale: 1.01, xPercent: -1.8, yPercent: 0 },
    scrimVariant: 'apartment',
  },
  {
    id: 'scene-06-choose-experience',
    indexLabel: '06',
    propertyLabel: { en: 'Two Destinations', ne: 'दुई गन्तव्य' },
    imageSrc: '/src/assets/images/hero_s06_patan_balcony_1798251799996.jpg',
    isConceptPlaceholder: true,
    alt: {
      en: 'Dual showcase comparing Patan Newari heritage living and Nagarjun contemporary apartment living',
      ne: 'पाटनको सम्पदा जीवनशैली र नागार्जुनको आधुनिक अपार्टमेन्टको तुलनात्मक दृश्य',
    },
    eyebrow: {
      en: 'Choose Your Experience',
      ne: 'आफ्नो अनुभव छान्नुहोस्',
    },
    headingLines: {
      en: ['Two destinations.', 'One feeling of home.'],
      ne: ['दुई गन्तव्य।', 'आफ्नै घरको आभास।'],
    },
    description: {
      en: 'Heritage warmth in historic Patan or quiet contemporary living in Nagarjun, Kathmandu.',
      ne: 'ऐतिहासिक पाटनको न्यानो सम्पदा वा नागार्जुन काठमाडौँको शान्त आधुनिक निवास।',
    },
    ctaLabel: {
      en: 'Book Your Stay',
      ne: 'बसाइ बुक गर्नुहोस्',
    },
    ctaTo: '/booking',
    start: 0.85,
    end: 1.0,
    focalPoint: '50% 50%',
    transformOrigin: '50% 50%',
    initialTransform: { scale: 1.06, xPercent: 0, yPercent: 0 },
    finalTransform: { scale: 1.0, xPercent: 0, yPercent: 0 },
    scrimVariant: 'split',
  },
];

export const SPLIT_FINALE_PANELS: SplitPanelConfig[] = [
  {
    id: 'patan',
    propertyLabel: {
      en: 'Ranas Stay — Patan',
      ne: 'रानाज स्टे — पाटन',
    },
    conceptSubtitle: {
      en: 'Heritage Living',
      ne: 'सम्पदा जीवनशैली',
    },
    locationNote: {
      en: 'Mangalbazar · Patan Durbar Square',
      ne: 'मङ्गलबजार · पाटन दरबार स्क्वायर',
    },
    ctaLabel: {
      en: 'Discover Patan',
      ne: 'पाटन अवलोकन',
    },
    ctaTo: '/properties/patan',
    imageSrc: '/src/assets/images/hero_s06_patan_balcony_1798251799996.jpg',
    focalPoint: '52% 48%',
    alt: {
      en: 'Golden hour balcony view from a restored Newari heritage house overlooking terracotta rooftops in Patan',
      ne: 'पाटनको नेवारी सम्पदा घरको बाल्कनीबाट देखिने सन्ध्याकालीन दृश्य',
    },
    accentHex: '#A15E45',
  },
  {
    id: 'nagarjun',
    propertyLabel: {
      en: 'Nagarjun Stay — Kathmandu',
      ne: 'नागार्जुन स्टे — काठमाडौँ',
    },
    conceptSubtitle: {
      en: 'Contemporary Living',
      ne: 'आधुनिक जीवनशैली',
    },
    locationNote: {
      en: 'Nagarjun Ward No. 5 · 2BHK Apartments',
      ne: 'नागार्जुन वडा नं. ५ · २बीएचके अपार्टमेन्ट',
    },
    ctaLabel: {
      en: 'Discover Nagarjun',
      ne: 'नागार्जुन अवलोकन',
    },
    ctaTo: '/properties/nagarjun',
    imageSrc: '/src/assets/images/hero_s04_nagarjun_living_1798251797911.jpg',
    focalPoint: '65% 48%',
    alt: {
      en: 'Contemporary sunlit 2BHK living room overlooking forested Nagarjun hills in Kathmandu',
      ne: 'हरियाली नागार्जुन डाँडातर्फ खुल्ने आधुनिक २बीएचके अपार्टमेन्ट बैठक कोठा',
    },
    accentHex: '#C9A978',
  },
];

export const HERO_SCRIM_GRADIENTS: Record<HeroSceneConfig['scrimVariant'], string> = {
  arrival:
    'linear-gradient(180deg, rgba(16,24,20,0.58) 0%, rgba(16,24,20,0.12) 26%, rgba(16,24,20,0.08) 46%, rgba(16,24,20,0.68) 76%, rgba(16,24,20,0.92) 100%)',
  courtyard:
    'linear-gradient(180deg, rgba(16,24,20,0.52) 0%, rgba(16,24,20,0.08) 28%, rgba(16,24,20,0.14) 50%, rgba(16,24,20,0.72) 80%, rgba(16,24,20,0.90) 100%)',
  'room-left':
    'linear-gradient(90deg, rgba(16,22,19,0.78) 0%, rgba(16,22,19,0.44) 44%, rgba(16,22,19,0.04) 72%, rgba(16,22,19,0.16) 100%), linear-gradient(180deg, rgba(16,22,19,0.52) 0%, transparent 24%, transparent 60%, rgba(16,22,19,0.84) 100%)',
  'match-cut':
    'linear-gradient(90deg, rgba(18,28,24,0.80) 0%, rgba(18,28,24,0.46) 40%, rgba(18,28,24,0.05) 62%, rgba(18,28,24,0.08) 100%), linear-gradient(180deg, rgba(18,28,24,0.58) 0%, transparent 24%, transparent 62%, rgba(18,28,24,0.82) 100%)',
  apartment:
    'linear-gradient(90deg, rgba(18,28,24,0.82) 0%, rgba(18,28,24,0.48) 44%, rgba(18,28,24,0.08) 72%, rgba(18,28,24,0.18) 100%), linear-gradient(180deg, rgba(18,28,24,0.56) 0%, transparent 24%, transparent 56%, rgba(18,28,24,0.86) 100%)',
  split:
    'linear-gradient(180deg, rgba(15,24,20,0.58) 0%, rgba(15,24,20,0.22) 32%, rgba(15,24,20,0.48) 72%, rgba(15,24,20,0.86) 100%)',
};

/**
 * Total pinned scroll length on desktop as a percentage of viewport height.
 * 460% gives ~5.6 viewports total travel for unhurried, responsive scrubbing across 6 scenes.
 */
export const HERO_PIN_SCROLL_PERCENT = 460;

/**
 * Shared architectural anchor coordinates for the Scene 03 -> Scene 04 signature window match-cut.
 * Both generated compositions align their dominant right-side window near this region.
 */
export const MATCH_CUT_WINDOW_INSET = {
  /** Initial clip matching the tall right-side architectural window pane */
  collapsed: 'inset(10% 10% 16% 58%)',
  /** Expanded clip filling the full viewport seamlessly */
  expanded: 'inset(0% 0% 0% 0%)',
};

/**
 * Centered doorway opening coordinates on Scene 01 (`hero_s01_patan_arrival`)
 * so Scene 02 expands directly out of the heritage entrance doorway.
 */
export const DOORWAY_PORTAL_INSET = {
  collapsed: 'inset(43% 45.2% 28% 45.2%)',
  expanded: 'inset(0% 0% 0% 0%)',
};
