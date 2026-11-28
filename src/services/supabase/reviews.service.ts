import { getSupabaseClient } from '../../lib/supabase';
import type { Database, GeneratedReviewRow } from '../../types/database.types';

export type GeneratedReviewInsert = Database['public']['Tables']['generated_reviews']['Insert'];
export type GeneratedReviewUpdate = Database['public']['Tables']['generated_reviews']['Update'];

export interface ReviewsService {
  saveGeneratedReview(payload: GeneratedReviewInsert): Promise<GeneratedReviewRow>;
  isReviewHashUsed(hotelId: string, reviewHash: string): Promise<boolean>;
  listRecentReviews(hotelId: string, limit?: number): Promise<GeneratedReviewRow[]>;
  updateReviewInteraction(
    reviewId: string,
    updates: GeneratedReviewUpdate
  ): Promise<GeneratedReviewRow>;
}

export const reviewsService: ReviewsService = {
  async saveGeneratedReview(payload: GeneratedReviewInsert): Promise<GeneratedReviewRow> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('generated_reviews')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save generated review: ${error.message}`);
    }
    return data;
  },

  async isReviewHashUsed(hotelId: string, reviewHash: string): Promise<boolean> {
    const client = getSupabaseClient();
    const { count, error } = await client
      .from('generated_reviews')
      .select('id', { count: 'exact', head: true })
      .eq('hotel_id', hotelId)
      .eq('review_hash', reviewHash);

    if (error) {
      throw new Error(`Failed to check review uniqueness hash: ${error.message}`);
    }
    return (count ?? 0) > 0;
  },

  async listRecentReviews(hotelId: string, limit = 25): Promise<GeneratedReviewRow[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('generated_reviews')
      .select('*')
      .eq('hotel_id', hotelId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Failed to fetch recent generated reviews: ${error.message}`);
    }
    return data ?? [];
  },

  async updateReviewInteraction(
    reviewId: string,
    updates: GeneratedReviewUpdate
  ): Promise<GeneratedReviewRow> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('generated_reviews')
      .update(updates)
      .eq('id', reviewId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update review interaction: ${error.message}`);
    }
    return data;
  },
};
