import type { MediaAsset } from '../types/hospitality';

/**
 * Centralized asset registry for RANAS STAY.
 * Replace the `url` values below (or update via Demo Admin -> Media Gallery)
 * when verified client photography becomes available.
 */
export const INITIAL_MEDIA_ASSETS: MediaAsset[] = [
  {
    id: 'media-hero-nepal',
    title: {
      en: 'Kathmandu Valley Courtyard at Twilight',
      ne: 'सन्ध्याकालीन काठमाडौँ उपत्यकाको आँगन',
    },
    alt: {
      en: 'Concept architectural view of a traditional Nepali brick courtyard lit by warm lanterns with distant Himalayan foothills',
      ne: 'परम्परागत नेपाली इँटाको आँगन र टाढा देखिने हिमाली पृष्ठभूमिको अवधारणात्मक तस्बिर',
    },
    caption: {
      en: 'Concept imagery representing the serene heritage atmosphere of Kathmandu Valley.',
      ne: 'काठमाडौँ उपत्यकाको शान्त सम्पदा वातावरण दर्शाउने अवधारणात्मक तस्बिर।',
    },
    url: '/src/assets/images/hero_ranas_nepal_1798248739474.jpg',
    type: 'image',
    propertyId: 'prop-patan',
    categories: ['all', 'patan', 'exterior'],
    aspect: 'wide',
    isConceptPlaceholder: true,
    order: 1,
  },
  {
    id: 'media-patan-exterior',
    title: {
      en: 'Traditional Newari Brick Facade',
      ne: 'परम्परागत नेवारी इँटाको बाहिरी स्वरूप',
    },
    alt: {
      en: 'Concept exterior view of a restored Newari heritage house with carved wooden windows in Patan',
      ne: 'पाटनको बुट्टेदार काठको झ्याल भएको परम्परागत नेवारी घरको अवधारणात्मक बाहिरी दृश्य',
    },
    caption: {
      en: 'Inspired by historic Mangalbazar craftsmanship (concept imagery for demo).',
      ne: 'ऐतिहासिक मङ्गलबजारको कलाकौशलबाट प्रेरित अवधारणात्मक तस्बिर।',
    },
    url: '/src/assets/images/patan_heritage_exterior_1798248739739.jpg',
    type: 'image',
    propertyId: 'prop-patan',
    categories: ['all', 'patan', 'exterior'],
    aspect: 'landscape',
    isConceptPlaceholder: true,
    order: 2,
  },
  {
    id: 'media-patan-suite',
    title: {
      en: 'Heritage Bedroom Concept',
      ne: 'सम्पदा शयनकक्ष अवधारणा',
    },
    alt: {
      en: 'Concept interior of a heritage bedroom with exposed terracotta brick walls, carved wood window seat, and ivory linen bedding',
      ne: 'इँटाको भित्ता, बुट्टेदार झ्याल र सुती ओछ्यानसहितको सम्पदा शयनकक्षको अवधारणात्मक दृश्य',
    },
    caption: {
      en: 'Illustrative heritage bedroom styling (actual Patan rooms to be photographed).',
      ne: 'उदाहरणका लागि सम्पदा शयनकक्षको साजसज्जा (वास्तविक कोठाका तस्बिर पछि राखिनेछ)।',
    },
    url: '/src/assets/images/patan_heritage_suite_1798248741152.jpg',
    type: 'image',
    propertyId: 'prop-patan',
    categories: ['all', 'patan', 'bedrooms'],
    aspect: 'landscape',
    isConceptPlaceholder: true,
    order: 3,
  },
  {
    id: 'media-nagarjun-living',
    title: {
      en: 'Nagarjun Contemporary Living & Dining',
      ne: 'नागार्जुन आधुनिक बैठक तथा डाइनिङ',
    },
    alt: {
      en: 'Concept interior of a sunlit modern 2BHK apartment living room opening toward green Nagarjun hillsides',
      ne: 'हरियाली नागार्जुन डाँडातर्फ खुल्ने उज्यालो आधुनिक २बीएचके अपार्टमेन्ट बैठक कोठा',
    },
    caption: {
      en: 'Concept styling for the furnished 2BHK living and dining spaces.',
      ne: 'सुसज्जित २बीएचके बैठक र डाइनिङ कक्षको अवधारणात्मक तस्बिर।',
    },
    url: '/src/assets/images/nagarjun_apartment_living_1798248737948.jpg',
    type: 'image',
    propertyId: 'prop-nagarjun',
    categories: ['all', 'nagarjun', 'living'],
    aspect: 'landscape',
    isConceptPlaceholder: true,
    order: 4,
  },
  {
    id: 'media-nagarjun-kitchen',
    title: {
      en: 'Fully Furnished Apartment Kitchen',
      ne: 'पूर्ण सुसज्जित अपार्टमेन्ट भान्सा',
    },
    alt: {
      en: 'Concept view of a contemporary serviced apartment kitchen with walnut cabinetry, stone countertop, and dining nook',
      ne: 'आधुनिक काठको क्याबिनेट र डाइनिङ टेबलसहितको पूर्ण सुसज्जित भान्सा',
    },
    caption: {
      en: 'Concept photograph illustrating long-stay residential kitchen comfort.',
      ne: 'लामो बसाइका लागि उपयुक्त आधुनिक भान्साको अवधारणात्मक तस्बिर।',
    },
    url: '/src/assets/images/nagarjun_apartment_kitchen_1798248741599.jpg',
    type: 'image',
    propertyId: 'prop-nagarjun',
    categories: ['all', 'nagarjun', 'facilities', 'living'],
    aspect: 'landscape',
    isConceptPlaceholder: true,
    order: 5,
  },
  {
    id: 'media-nagarjun-sauna',
    title: {
      en: 'Private Timber Sauna & Wellness Corner',
      ne: 'काठको सौना र वेलनेस सुविधा',
    },
    alt: {
      en: 'Concept view of a calm cedar wood sauna room with warm indirect lighting and rolled cotton towels',
      ne: 'न्यानो बत्ती र सुती तौलियासहितको शान्त देवदार काठको सौना कक्ष',
    },
    caption: {
      en: 'Concept view illustrating Nagarjun Stay wellness and sauna comfort.',
      ne: 'नागार्जुन स्टेको सौना र वेलनेस सुविधा दर्शाउने अवधारणात्मक तस्बिर।',
    },
    url: '/src/assets/images/nagarjun_wellness_sauna_1798248738088.jpg',
    type: 'image',
    propertyId: 'prop-nagarjun',
    categories: ['all', 'nagarjun', 'facilities'],
    aspect: 'landscape',
    isConceptPlaceholder: true,
    order: 6,
  },
];

export const getMediaById = (assets: MediaAsset[], id?: string): MediaAsset | undefined => {
  if (!id) return assets[0];
  return assets.find((m) => m.id === id) || assets[0];
};
