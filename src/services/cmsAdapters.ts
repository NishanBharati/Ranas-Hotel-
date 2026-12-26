/**
 * Provider-independent CMS Backend Architecture for RANAS STAY.
 *
 * Clearly separates the current localStorage-backed Demo Mode from the
 * secure server-side adapters required in production:
 * - AuthAdapter: Verified sign-in, session tokens, and RBAC (e.g. Firebase Auth, Auth0, Supabase Auth)
 * - DatabaseAdapter: Persistent server-side CRUD with server-side validation & rules (e.g. Firestore, PostgreSQL)
 * - MediaStorageAdapter: Authenticated object uploads & signed/CDN URLs (e.g. Cloud Storage, S3, R2)
 *
 * SECURITY NOTICE:
 * Demo Mode performs NO authentication and NO encryption. Never store real
 * guest PII or production credentials inside browser localStorage.
 */

import type {
  AccommodationUnit,
  AdminUserRole,
  BookingEnquiry,
  EnquiryStatus,
  Facility,
  GuestReview,
  MediaAsset,
  NearbyAttraction,
  Property,
  RanasDataStore,
  SiteSettings,
  TravelGuideArticle,
} from '../types/hospitality';

export type BackendEnvironmentMode = 'demo_local' | 'production';

export interface AuthenticatedSession {
  userId: string;
  email: string;
  displayName: string;
  role: AdminUserRole['role'];
  allowedPropertyIds: string[] | '*';
  expiresAt: string;
}

export interface AuthAdapter {
  mode: BackendEnvironmentMode;
  isConfigured(): boolean;
  getCurrentSession(): Promise<AuthenticatedSession | null>;
  signInWithEmail(email: string, password: string): Promise<AuthenticatedSession>;
  signOut(): Promise<void>;
  hasPermission(
    session: AuthenticatedSession | null,
    action: 'manage_properties' | 'manage_pricing' | 'manage_content' | 'manage_enquiries' | 'manage_settings',
    propertyId?: string
  ): boolean;
}

export interface DatabaseAdapter {
  mode: BackendEnvironmentMode;
  isConfigured(): boolean;
  loadStore(): Promise<RanasDataStore>;
  saveProperty(property: Property): Promise<Property>;
  deleteProperty(id: string): Promise<void>;
  saveUnit(unit: AccommodationUnit): Promise<AccommodationUnit>;
  deleteUnit(id: string): Promise<void>;
  saveFacility(facility: Facility): Promise<Facility>;
  deleteFacility(id: string): Promise<void>;
  saveArticle(article: TravelGuideArticle): Promise<TravelGuideArticle>;
  deleteArticle(id: string): Promise<void>;
  saveAttraction(attraction: NearbyAttraction): Promise<NearbyAttraction>;
  deleteAttraction(id: string): Promise<void>;
  saveReview(review: GuestReview): Promise<GuestReview>;
  deleteReview(id: string): Promise<void>;
  submitEnquiry(enquiry: BookingEnquiry): Promise<{ stored: boolean; transmitted: boolean; id: string }>;
  updateEnquiryStatus(id: string, status: EnquiryStatus): Promise<void>;
  deleteEnquiry(id: string): Promise<void>;
  saveSettings(settings: SiteSettings): Promise<SiteSettings>;
}

export interface MediaUploadResult {
  url: string;
  storageKey: string;
  contentType: string;
  sizeBytes: number;
  persistedInCloud: boolean;
}

export interface MediaStorageAdapter {
  mode: BackendEnvironmentMode;
  isConfigured(): boolean;
  maxUploadBytes: number;
  uploadFile(file: File, folder: 'properties' | 'units' | 'articles' | 'gallery'): Promise<MediaUploadResult>;
  deleteFile(storageKey: string): Promise<void>;
  getPublicUrl(storageKey: string): string;
}

/**
 * Honest demonstration auth adapter that explicitly reports no real auth is enabled.
 */
export const demoAuthAdapter: AuthAdapter = {
  mode: 'demo_local',
  isConfigured: () => false,
  async getCurrentSession() {
    return null;
  },
  async signInWithEmail() {
    throw new Error(
      'Production authentication is not configured in Demo Mode. Connect Firebase Auth or a secure server session before enabling login.'
    );
  },
  async signOut() {
    // No-op in unauthenticated local demo
  },
  hasPermission() {
    // Demo mode permits local preview editing only; never use this logic in production.
    return false;
  },
};

export interface ProductionReadinessItem {
  id: string;
  layer: string;
  interfaceName: string;
  demoState: string;
  productionRequirement: string;
}

export const PRODUCTION_READINESS_CHECKLIST: ProductionReadinessItem[] = [
  {
    id: 'auth',
    layer: 'Authentication & RBAC',
    interfaceName: 'AuthAdapter',
    demoState: 'Unauthenticated preview (no login enforced)',
    productionRequirement:
      'Connect Firebase Auth, Supabase Auth, or OAuth with server-verified role claims (Owner, Manager, Editor, Front Desk).',
  },
  {
    id: 'db',
    layer: 'Database Persistence',
    interfaceName: 'DatabaseAdapter',
    demoState: 'Browser localStorage (device-local only)',
    productionRequirement:
      'Connect Cloud Firestore or PostgreSQL with server-side validation, audit timestamps, and tenant access rules.',
  },
  {
    id: 'media',
    layer: 'Media & Asset Storage',
    interfaceName: 'MediaStorageAdapter',
    demoState: 'External URLs or small local data previews',
    productionRequirement:
      'Connect Cloud Storage, S3, or Cloudflare R2 with authenticated signed uploads, MIME validation, and CDN delivery.',
  },
  {
    id: 'channels',
    layer: 'OTA & Channel Manager',
    interfaceName: 'ChannelManagerAdapter',
    demoState: 'External links & manual enquiry queue',
    productionRequirement:
      'Connect SiteMinder, Cloudbeds, or Beds24 APIs via server-side proxy routes for live rates, calendars, and webhooks.',
  },
];
