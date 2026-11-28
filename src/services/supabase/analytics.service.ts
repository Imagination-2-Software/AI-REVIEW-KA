import { getSupabaseClient } from '../../lib/supabase';
import type { Database, QRAnalyticsRow } from '../../types/database.types';

export type QRAnalyticsInsert = Database['public']['Tables']['qr_analytics']['Insert'];

export interface AnalyticsSummary {
  totalScans: number;
  totalFeedbackSubmitted: number;
  totalReviewsCopied: number;
  totalGoogleRedirects: number;
}

export interface AnalyticsService {
  recordEvent(payload: QRAnalyticsInsert): Promise<QRAnalyticsRow>;
  getEventCounts(hotelId: string): Promise<AnalyticsSummary>;
  listRecentEvents(hotelId: string, limit?: number): Promise<QRAnalyticsRow[]>;
}

export const analyticsService: AnalyticsService = {
  async recordEvent(payload: QRAnalyticsInsert): Promise<QRAnalyticsRow> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('qr_analytics')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to record QR analytics event: ${error.message}`);
    }
    return data;
  },

  async getEventCounts(hotelId: string): Promise<AnalyticsSummary> {
    const client = getSupabaseClient();
    const [scans, feedback, copied, redirects] = await Promise.all([
      client
        .from('qr_analytics')
        .select('id', { count: 'exact', head: true })
        .eq('hotel_id', hotelId)
        .eq('event_type', 'scan'),
      client
        .from('qr_analytics')
        .select('id', { count: 'exact', head: true })
        .eq('hotel_id', hotelId)
        .eq('event_type', 'feedback_submitted'),
      client
        .from('qr_analytics')
        .select('id', { count: 'exact', head: true })
        .eq('hotel_id', hotelId)
        .eq('event_type', 'review_copied'),
      client
        .from('qr_analytics')
        .select('id', { count: 'exact', head: true })
        .eq('hotel_id', hotelId)
        .eq('event_type', 'google_redirect'),
    ]);

    const firstError = scans.error || feedback.error || copied.error || redirects.error;
    if (firstError) {
      throw new Error(`Failed to fetch QR analytics summary: ${firstError.message}`);
    }

    return {
      totalScans: scans.count ?? 0,
      totalFeedbackSubmitted: feedback.count ?? 0,
      totalReviewsCopied: copied.count ?? 0,
      totalGoogleRedirects: redirects.count ?? 0,
    };
  },

  async listRecentEvents(hotelId: string, limit = 50): Promise<QRAnalyticsRow[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('qr_analytics')
      .select('*')
      .eq('hotel_id', hotelId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Failed to fetch recent QR analytics events: ${error.message}`);
    }
    return data ?? [];
  },
};
