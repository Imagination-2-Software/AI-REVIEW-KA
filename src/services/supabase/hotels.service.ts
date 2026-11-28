import { getSupabaseClient } from '../../lib/supabase';
import type { Database, HotelRow } from '../../types/database.types';

export type HotelInsert = Database['public']['Tables']['hotels']['Insert'];
export type HotelUpdate = Database['public']['Tables']['hotels']['Update'];

export interface HotelsService {
  getHotelById(hotelId: string): Promise<HotelRow | null>;
  getPrimaryHotel(): Promise<HotelRow | null>;
  updateHotelProfile(hotelId: string, updates: HotelUpdate): Promise<HotelRow>;
}

export const hotelsService: HotelsService = {
  async getHotelById(hotelId: string): Promise<HotelRow | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('hotels')
      .select('*')
      .eq('id', hotelId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch hotel profile: ${error.message}`);
    }
    return data;
  },

  async getPrimaryHotel(): Promise<HotelRow | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('hotels')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to fetch primary hotel: ${error.message}`);
    }
    return data;
  },

  async updateHotelProfile(hotelId: string, updates: HotelUpdate): Promise<HotelRow> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('hotels')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', hotelId)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update hotel profile: ${error.message}`);
    }
    return data;
  },
};
