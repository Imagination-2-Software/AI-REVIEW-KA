import { getSupabaseClient } from '../../lib/supabase';
import type { Database, GuestFeedbackRow } from '../../types/database.types';

export type GuestFeedbackInsert = Database['public']['Tables']['guests_feedback']['Insert'];
export type GuestFeedbackUpdate = Database['public']['Tables']['guests_feedback']['Update'];

export interface FeedbackListOptions {
  hotelId: string;
  limit?: number;
  offset?: number;
  minRating?: number;
  maxRating?: number;
}

export interface FeedbackService {
  submitFeedback(payload: GuestFeedbackInsert): Promise<GuestFeedbackRow>;
  listFeedback(options: FeedbackListOptions): Promise<GuestFeedbackRow[]>;
  updateFeedbackFlags(feedbackId: string, updates: GuestFeedbackUpdate): Promise<GuestFeedbackRow>;
}

export const feedbackService: FeedbackService = {
  async submitFeedback(payload: GuestFeedbackInsert): Promise<GuestFeedbackRow> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('guests_feedback')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to submit guest feedback: ${error.message}`);
    }
    return data;
  },

  async listFeedback(options: FeedbackListOptions): Promise<GuestFeedbackRow[]> {
    const client = getSupabaseClient();
    const { hotelId, limit = 50, offset = 0, minRating, maxRating } = options;

    let query = client
      .from('guests_feedback')
      .select('*')
      .eq('hotel_id', hotelId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (typeof minRating === 'number') {
      query = query.gte('rating', minRating);
    }
    if (typeof maxRating === 'number') {
      query = query.lte('rating', maxRating);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(`Failed to list guest feedback: ${error.message}`);
    }
    return data ?? [];
  },

  async updateFeedbackFlags(
    feedbackId: string,
    updates: GuestFeedbackUpdate
  ): Promise<GuestFeedbackRow> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('guests_feedback')
      .update(updates)
      .eq('id', feedbackId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update feedback flags: ${error.message}`);
    }
    return data;
  },
};
