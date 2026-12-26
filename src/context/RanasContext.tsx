import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from 'react';
import type {
  AccommodationUnit,
  BookingEnquiry,
  BookingPrefill,
  EnquiryStatus,
  Facility,
  GuestReview,
  Language,
  MediaAsset,
  NearbyAttraction,
  Property,
  RanasDataStore,
  SiteSettings,
  TravelGuideArticle,
} from '../types/hospitality';
import { INITIAL_RANAS_DATA } from '../data/initialData';
import { getTranslations } from '../i18n/translations';
import { trackEvent } from '../services/seo';

const STORAGE_KEY = 'ranas_stay_demo_store_v1';
const LANG_KEY = 'ranas_stay_language_v1';

interface RanasContextValue {
  data: RanasDataStore;
  publishedProperties: Property[];
  language: Language;
  setLanguage: (lang: Language) => void;
  t: ReturnType<typeof getTranslations>;
  bookingPrefill: BookingPrefill;
  setBookingPrefill: (prefill: BookingPrefill) => void;
  // CRUD mutations (persisted to localStorage for Demo Admin)
  addProperty: (property: Property) => void;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  addUnit: (unit: AccommodationUnit) => void;
  updateUnit: (id: string, patch: Partial<AccommodationUnit>) => void;
  deleteUnit: (id: string) => void;
  addFacility: (facility: Facility) => void;
  updateFacility: (id: string, patch: Partial<Facility>) => void;
  deleteFacility: (id: string) => void;
  addMedia: (media: MediaAsset) => void;
  updateMedia: (id: string, patch: Partial<MediaAsset>) => void;
  deleteMedia: (id: string) => void;
  addEnquiry: (enquiry: Omit<BookingEnquiry, 'id' | 'createdAt' | 'status' | 'source'>) => BookingEnquiry;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => void;
  deleteEnquiry: (id: string) => void;
  addReview: (review: GuestReview) => void;
  updateReview: (id: string, patch: Partial<GuestReview>) => void;
  deleteReview: (id: string) => void;
  addArticle: (article: TravelGuideArticle) => void;
  updateArticle: (id: string, patch: Partial<TravelGuideArticle>) => void;
  deleteArticle: (id: string) => void;
  addAttraction: (attraction: NearbyAttraction) => void;
  updateAttraction: (id: string, patch: Partial<NearbyAttraction>) => void;
  deleteAttraction: (id: string) => void;
  updateSettings: (patch: Partial<SiteSettings>) => void;
  resetDemoData: () => void;
  getMediaUrl: (mediaId?: string) => string;
  getMediaItem: (mediaId?: string) => MediaAsset | undefined;
}

const RanasContext = createContext<RanasContextValue | null>(null);

function loadInitialStore(): RanasDataStore {
  if (typeof window === 'undefined') return INITIAL_RANAS_DATA;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_RANAS_DATA;
    const parsed = JSON.parse(raw) as Partial<RanasDataStore>;
    if (!parsed || !Array.isArray(parsed.properties) || !parsed.settings) {
      return INITIAL_RANAS_DATA;
    }
    return {
      ...INITIAL_RANAS_DATA,
      ...parsed,
      properties: parsed.properties,
      units: Array.isArray(parsed.units) ? parsed.units : INITIAL_RANAS_DATA.units,
      facilities: Array.isArray(parsed.facilities) ? parsed.facilities : INITIAL_RANAS_DATA.facilities,
      media: Array.isArray(parsed.media) ? parsed.media : INITIAL_RANAS_DATA.media,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : INITIAL_RANAS_DATA.enquiries,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : INITIAL_RANAS_DATA.reviews,
      articles: Array.isArray(parsed.articles) ? parsed.articles : INITIAL_RANAS_DATA.articles,
      attractions: Array.isArray(parsed.attractions) ? parsed.attractions : INITIAL_RANAS_DATA.attractions,
      roles: Array.isArray(parsed.roles) ? parsed.roles : INITIAL_RANAS_DATA.roles,
      settings: {
        ...INITIAL_RANAS_DATA.settings,
        ...parsed.settings,
        generalContact: {
          ...INITIAL_RANAS_DATA.settings.generalContact,
          ...(parsed.settings.generalContact || {}),
        },
        socialLinks: {
          ...INITIAL_RANAS_DATA.settings.socialLinks,
          ...(parsed.settings.socialLinks || {}),
        },
        policies: {
          ...INITIAL_RANAS_DATA.settings.policies,
          ...(parsed.settings.policies || {}),
        },
        seo: {
          ...INITIAL_RANAS_DATA.settings.seo,
          ...(parsed.settings.seo || {}),
        },
        channelManager: {
          ...INITIAL_RANAS_DATA.settings.channelManager,
          ...(parsed.settings.channelManager || {}),
        },
      },
    };
  } catch {
    return INITIAL_RANAS_DATA;
  }
}

function loadInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  const stored = window.localStorage.getItem(LANG_KEY);
  return stored === 'ne' ? 'ne' : 'en';
}

export const RanasProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<RanasDataStore>(loadInitialStore);
  const dataRef = useRef<RanasDataStore>(data);
  const [language, setLanguageState] = useState<Language>(loadInitialLanguage);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill>({});

  useEffect(() => {
    dataRef.current = data;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [data]);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(LANG_KEY, language);
    } catch {
      // Ignore
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    trackEvent('language_change', { language: lang });
  }, []);

  const t = useMemo(() => getTranslations(language), [language]);

  const publishedProperties = useMemo(
    () =>
      [...data.properties]
        .filter((p) => p.published)
        .sort((a, b) => a.order - b.order),
    [data.properties]
  );

  const addProperty = useCallback((property: Property) => {
    setData((prev) => ({
      ...prev,
      properties: [...prev.properties, property],
    }));
  }, []);

  const updateProperty = useCallback((id: string, patch: Partial<Property>) => {
    setData((prev) => ({
      ...prev,
      properties: prev.properties.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deleteProperty = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      properties: prev.properties.filter((p) => p.id !== id),
      units: prev.units.filter((u) => u.propertyId !== id),
      attractions: prev.attractions.filter((a) => a.propertyId !== id),
      facilities: prev.facilities.map((f) => ({
        ...f,
        propertyIds: f.propertyIds.filter((pid) => pid !== id),
      })),
      articles: prev.articles.map((a) =>
        a.relatedPropertyId === id ? { ...a, relatedPropertyId: undefined } : a
      ),
    }));
  }, []);

  const addUnit = useCallback((unit: AccommodationUnit) => {
    setData((prev) => ({
      ...prev,
      units: [...prev.units, unit],
    }));
  }, []);

  const updateUnit = useCallback((id: string, patch: Partial<AccommodationUnit>) => {
    setData((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
  }, []);

  const deleteUnit = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      units: prev.units.filter((u) => u.id !== id),
    }));
  }, []);

  const addFacility = useCallback((facility: Facility) => {
    setData((prev) => ({
      ...prev,
      facilities: [...prev.facilities, facility],
    }));
  }, []);

  const updateFacility = useCallback((id: string, patch: Partial<Facility>) => {
    setData((prev) => ({
      ...prev,
      facilities: prev.facilities.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  }, []);

  const deleteFacility = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      facilities: prev.facilities.filter((f) => f.id !== id),
    }));
  }, []);

  const addMedia = useCallback((media: MediaAsset) => {
    setData((prev) => ({
      ...prev,
      media: [...prev.media, media],
    }));
  }, []);

  const updateMedia = useCallback((id: string, patch: Partial<MediaAsset>) => {
    setData((prev) => ({
      ...prev,
      media: prev.media.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
  }, []);

  const deleteMedia = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
    }));
  }, []);

  const addEnquiry = useCallback(
    (payload: Omit<BookingEnquiry, 'id' | 'createdAt' | 'status' | 'source'>): BookingEnquiry => {
      const record: BookingEnquiry = {
        ...payload,
        id: `ENQ-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 90 + 10)}`,
        createdAt: new Date().toISOString(),
        status: 'pending',
        source: 'demo_web_form',
      };
      const nextStore: RanasDataStore = {
        ...dataRef.current,
        enquiries: [record, ...dataRef.current.enquiries],
      };
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextStore));
        } catch {
          // Keep record in session memory if localStorage quota is full or blocked
        }
      }
      dataRef.current = nextStore;
      setData(nextStore);
      trackEvent('booking_enquiry_submit', {
        property: payload.propertyId,
        nights: payload.nights,
      });
      return record;
    },
    []
  );

  const updateEnquiryStatus = useCallback((id: string, status: EnquiryStatus) => {
    setData((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
    }));
  }, []);

  const deleteEnquiry = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      enquiries: prev.enquiries.filter((e) => e.id !== id),
    }));
  }, []);

  const addReview = useCallback((review: GuestReview) => {
    setData((prev) => ({ ...prev, reviews: [review, ...prev.reviews] }));
  }, []);

  const updateReview = useCallback((id: string, patch: Partial<GuestReview>) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
  }, []);

  const deleteReview = useCallback((id: string) => {
    setData((prev) => ({ ...prev, reviews: prev.reviews.filter((r) => r.id !== id) }));
  }, []);

  const addArticle = useCallback((article: TravelGuideArticle) => {
    setData((prev) => ({ ...prev, articles: [article, ...prev.articles] }));
  }, []);

  const updateArticle = useCallback((id: string, patch: Partial<TravelGuideArticle>) => {
    setData((prev) => ({
      ...prev,
      articles: prev.articles.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const deleteArticle = useCallback((id: string) => {
    setData((prev) => ({ ...prev, articles: prev.articles.filter((a) => a.id !== id) }));
  }, []);

  const addAttraction = useCallback((attraction: NearbyAttraction) => {
    setData((prev) => ({ ...prev, attractions: [...prev.attractions, attraction] }));
  }, []);

  const updateAttraction = useCallback((id: string, patch: Partial<NearbyAttraction>) => {
    setData((prev) => ({
      ...prev,
      attractions: prev.attractions.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const deleteAttraction = useCallback((id: string) => {
    setData((prev) => ({ ...prev, attractions: prev.attractions.filter((a) => a.id !== id) }));
  }, []);

  const updateSettings = useCallback((patch: Partial<SiteSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
      },
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setData(INITIAL_RANAS_DATA);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const getMediaItem = useCallback(
    (mediaId?: string) => {
      if (!mediaId) return data.media[0];
      return data.media.find((m) => m.id === mediaId) || data.media[0];
    },
    [data.media]
  );

  const getMediaUrl = useCallback(
    (mediaId?: string) => {
      const item = getMediaItem(mediaId);
      return item?.url || '';
    },
    [getMediaItem]
  );

  const value: RanasContextValue = {
    data,
    publishedProperties,
    language,
    setLanguage,
    t,
    bookingPrefill,
    setBookingPrefill,
    addProperty,
    updateProperty,
    deleteProperty,
    addUnit,
    updateUnit,
    deleteUnit,
    addFacility,
    updateFacility,
    deleteFacility,
    addMedia,
    updateMedia,
    deleteMedia,
    addEnquiry,
    updateEnquiryStatus,
    deleteEnquiry,
    addReview,
    updateReview,
    deleteReview,
    addArticle,
    updateArticle,
    deleteArticle,
    addAttraction,
    updateAttraction,
    deleteAttraction,
    updateSettings,
    resetDemoData,
    getMediaUrl,
    getMediaItem,
  };

  return <RanasContext.Provider value={value}>{children}</RanasContext.Provider>;
};

export function useRanas() {
  const ctx = useContext(RanasContext);
  if (!ctx) throw new Error('useRanas must be used within RanasProvider');
  return ctx;
}
