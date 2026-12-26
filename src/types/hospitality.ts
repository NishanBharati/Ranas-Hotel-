export type Language = 'en' | 'ne';

export type PropertyTheme = 'heritage' | 'contemporary';

export interface LocalizedText {
  en: string;
  ne: string;
}

export interface OTALinks {
  airbnbUrl: string;
  bookingComUrl: string;
  agodaUrl: string;
}

export interface SocialLinks {
  facebook: string;
  instagram: string;
  tiktok: string;
  youtube: string;
  whatsapp: string;
}

export interface MapConfig {
  label: LocalizedText;
  areaQuery: string;
  embedUrl: string; // Optional custom Google Maps embed iframe URL
  externalUrl: string; // Optional verified "View on Map" URL
  directionsUrl: string; // Optional verified "Get Directions" URL
  latitude?: string;
  longitude?: string;
  isVerifiedExactPin: boolean;
}

export interface ContactInfo {
  phone: string;
  whatsapp: string;
  email: string;
  addressDisplay: LocalizedText;
}

export interface Facility {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  icon: string; // Lucide icon name
  category: 'comfort' | 'kitchen' | 'wellness' | 'services' | 'heritage' | 'connectivity';
  propertyIds: string[]; // which properties offer this
  isDemoSample?: boolean;
}

export interface AccommodationUnit {
  id: string;
  propertyId: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  fullDescription: LocalizedText;
  unitType: LocalizedText;
  sampleNightlyRateUSD: number | null;
  isSampleRate: boolean;
  maxGuests: number;
  bedrooms: number;
  sizeNote?: LocalizedText;
  facilityIds: string[];
  images: string[]; // MediaAsset ids
  otaLinks: OTALinks;
  status: 'published' | 'draft' | 'unavailable';
  isDemoUnit: boolean;
}

export interface NearbyAttraction {
  id: string;
  propertyId: string;
  name: LocalizedText;
  category: LocalizedText;
  distanceNote: LocalizedText; // Approximate only — never invent unverified durations
  description: LocalizedText;
  imageId: string;
  mapUrl?: string;
  isVerifiedDistance: boolean;
}

export interface Property {
  id: string;
  slug: string;
  displayName: string;
  formerName?: string;
  locationShort: LocalizedText;
  conceptLabel: LocalizedText; // e.g., Heritage Living / Contemporary Living
  showcaseHeading: LocalizedText;
  tagline: LocalizedText;
  shortDescription: LocalizedText;
  overview: LocalizedText;
  storyTitle: LocalizedText;
  storyBody: LocalizedText;
  theme: PropertyTheme;
  accentColor: string;
  heroImageId: string;
  cardImageId: string;
  galleryImageIds: string[];
  facilityIds: string[];
  highlights: LocalizedText[];
  mapConfig: MapConfig;
  otaLinks: OTALinks;
  socialLinks: SocialLinks;
  contact: ContactInfo;
  published: boolean;
  order: number;
  seoTitle?: string;
  seoDescription?: string;
}

export type MediaCategory =
  | 'all'
  | 'patan'
  | 'nagarjun'
  | 'bedrooms'
  | 'living'
  | 'facilities'
  | 'exterior'
  | 'videos';

export interface MediaAsset {
  id: string;
  title: LocalizedText;
  alt: LocalizedText;
  caption: LocalizedText;
  url: string;
  type: 'image' | 'video';
  posterUrl?: string;
  propertyId?: string;
  categories: MediaCategory[];
  aspect: 'landscape' | 'portrait' | 'square' | 'wide';
  isConceptPlaceholder: boolean;
  order: number;
}

export type EnquiryStatus = 'pending' | 'contacted' | 'confirmed_manually' | 'cancelled';

export interface BookingEnquiry {
  id: string;
  createdAt: string;
  propertyId: string;
  propertyName: string;
  unitId?: string;
  unitName?: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  guestName: string;
  phone: string;
  email: string;
  specialRequests: string;
  estimatedCostUSD: number | null;
  status: EnquiryStatus;
  consentGiven: boolean;
  source: 'demo_web_form';
}

export interface GuestReview {
  id: string;
  propertyId: string;
  guestName: string;
  country: string;
  rating: number;
  reviewText: LocalizedText;
  source: string;
  date: string;
  isSampleLayout: boolean;
  approved: boolean;
}

export interface TravelGuideArticle {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText[]; // Paragraphs
  category: LocalizedText;
  coverImageId: string;
  relatedPropertyId?: string;
  publishedDate: string;
  readMinutes: number;
  author: string;
  seoTitle?: string;
  seoDescription?: string;
  published: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: LocalizedText;
  heroLabel: LocalizedText;
  heroHeadingLine1: LocalizedText;
  heroHeadingLine2: LocalizedText;
  heroSubheading: LocalizedText;
  generalContact: ContactInfo;
  socialLinks: SocialLinks;
  policies: {
    checkInOutNote: LocalizedText;
    cancellationNote: LocalizedText;
    privacySummary: LocalizedText;
  };
  seo: {
    defaultTitle: string;
    defaultDescription: string;
    canonicalBaseUrl: string;
    ga4MeasurementId: string;
    gtmContainerId: string;
    searchConsoleVerification: string;
  };
  channelManager: {
    activeProvider: 'none' | 'siteminder' | 'cloudbeds' | 'beds24' | 'custom';
    connected: boolean;
    endpointHint: string;
  };
  demoNoticeEnabled: boolean;
}

export interface BookingPrefill {
  propertyId?: string;
  unitId?: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
}

export interface AdminUserRole {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Property Manager' | 'Content Editor' | 'Front Desk';
  scope: string;
  status: 'demo_placeholder';
}

export interface RanasDataStore {
  properties: Property[];
  units: AccommodationUnit[];
  facilities: Facility[];
  media: MediaAsset[];
  enquiries: BookingEnquiry[];
  reviews: GuestReview[];
  articles: TravelGuideArticle[];
  attractions: NearbyAttraction[];
  settings: SiteSettings;
  roles: AdminUserRole[];
}
