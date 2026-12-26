/**
 * Provider-independent Channel Manager Architecture for RANAS STAY.
 *
 * Supported future integration targets (require official partner credentials,
 * API approval, and server-side proxy endpoints):
 * - SiteMinder
 * - Cloudbeds
 * - Beds24
 * - Other OTA-compliant PMS/Channel Managers
 *
 * Note: No live synchronization is performed in client demonstration mode.
 */

export type ChannelManagerProviderId = 'none' | 'siteminder' | 'cloudbeds' | 'beds24' | 'custom';

export interface AvailabilityQuery {
  propertyId: string;
  unitId?: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
}

export interface AvailabilityResult {
  connected: boolean;
  provider: ChannelManagerProviderId;
  available: boolean | null; // null when unconnected
  message: string;
}

export interface RatePlanResult {
  connected: boolean;
  currency: string;
  nightlyRate: number | null;
  totalEstimated: number | null;
}

export interface ChannelReservationPayload {
  propertyId: string;
  unitId?: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  adults: number;
  children: number;
  notes?: string;
}

export interface ChannelManagerAdapter {
  provider: ChannelManagerProviderId;
  isConfigured(): boolean;
  checkAvailability(query: AvailabilityQuery): Promise<AvailabilityResult>;
  fetchRates(query: AvailabilityQuery): Promise<RatePlanResult>;
  createBooking(payload: ChannelReservationPayload): Promise<{ success: boolean; reference?: string; message: string }>;
  syncInventory(propertyId: string): Promise<{ synced: boolean; lastChecked?: string }>;
  handleWebhook(eventType: string, payload: unknown): Promise<{ acknowledged: boolean }>;
}

/**
 * Safe demonstration adapter that explicitly reports no live OTA connection.
 */
export const demoChannelManagerAdapter: ChannelManagerAdapter = {
  provider: 'none',
  isConfigured: () => false,
  async checkAvailability() {
    return {
      connected: false,
      provider: 'none',
      available: null,
      message: 'Live channel manager is not connected in demonstration mode.',
    };
  },
  async fetchRates() {
    return {
      connected: false,
      currency: 'USD',
      nightlyRate: null,
      totalEstimated: null,
    };
  },
  async createBooking() {
    return {
      success: false,
      message: 'Direct booking confirmation requires an active backend and channel manager connection.',
    };
  },
  async syncInventory() {
    return { synced: false };
  },
  async handleWebhook() {
    return { acknowledged: false };
  },
};
