export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      hotels: {
        Row: {
          id: string;
          name: string;
          tagline: string | null;
          address: string | null;
          city: string | null;
          state: string | null;
          pincode: string | null;
          phone: string | null;
          email: string | null;
          website_url: string | null;
          google_review_url: string | null;
          logo_url: string | null;
          default_language: 'en' | 'hi' | 'hinglish';
          welcome_title: string | null;
          welcome_subtitle: string | null;
          thank_you_title: string | null;
          thank_you_message: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          tagline?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          pincode?: string | null;
          phone?: string | null;
          email?: string | null;
          website_url?: string | null;
          google_review_url?: string | null;
          logo_url?: string | null;
          default_language?: 'en' | 'hi' | 'hinglish';
          welcome_title?: string | null;
          welcome_subtitle?: string | null;
          thank_you_title?: string | null;
          thank_you_message?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          tagline?: string | null;
          address?: string | null;
          city?: string | null;
          state?: string | null;
          pincode?: string | null;
          phone?: string | null;
          email?: string | null;
          website_url?: string | null;
          google_review_url?: string | null;
          logo_url?: string | null;
          default_language?: 'en' | 'hi' | 'hinglish';
          welcome_title?: string | null;
          welcome_subtitle?: string | null;
          thank_you_title?: string | null;
          thank_you_message?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      guests_feedback: {
        Row: {
          id: string;
          hotel_id: string;
          guest_code: string | null;
          rating: number;
          categories: Json;
          custom_comment: string | null;
          language: 'en' | 'hi' | 'hinglish';
          qr_source: string | null;
          copied_review: boolean;
          clicked_google_redirect: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          hotel_id: string;
          guest_code?: string | null;
          rating: number;
          categories?: Json;
          custom_comment?: string | null;
          language?: 'en' | 'hi' | 'hinglish';
          qr_source?: string | null;
          copied_review?: boolean;
          clicked_google_redirect?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          hotel_id?: string;
          guest_code?: string | null;
          rating?: number;
          categories?: Json;
          custom_comment?: string | null;
          language?: 'en' | 'hi' | 'hinglish';
          qr_source?: string | null;
          copied_review?: boolean;
          clicked_google_redirect?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'guests_feedback_hotel_id_fkey';
            columns: ['hotel_id'];
            isOneToOne: false;
            referencedRelation: 'hotels';
            referencedColumns: ['id'];
          }
        ];
      };
      generated_reviews: {
        Row: {
          id: string;
          hotel_id: string;
          feedback_id: string | null;
          generated_review: string;
          normalized_review: string;
          review_hash: string;
          language: 'en' | 'hi' | 'hinglish';
          rating: number;
          generation_model: string;
          generation_status: string;
          regeneration_count: number;
          google_redirected: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          hotel_id: string;
          feedback_id?: string | null;
          generated_review: string;
          normalized_review: string;
          review_hash: string;
          language?: 'en' | 'hi' | 'hinglish';
          rating?: number;
          generation_model?: string;
          generation_status?: string;
          regeneration_count?: number;
          google_redirected?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          hotel_id?: string;
          feedback_id?: string | null;
          generated_review?: string;
          normalized_review?: string;
          review_hash?: string;
          language?: 'en' | 'hi' | 'hinglish';
          rating?: number;
          generation_model?: string;
          generation_status?: string;
          regeneration_count?: number;
          google_redirected?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'generated_reviews_hotel_id_fkey';
            columns: ['hotel_id'];
            isOneToOne: false;
            referencedRelation: 'hotels';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'generated_reviews_feedback_id_fkey';
            columns: ['feedback_id'];
            isOneToOne: false;
            referencedRelation: 'guests_feedback';
            referencedColumns: ['id'];
          }
        ];
      };
      qr_analytics: {
        Row: {
          id: string;
          hotel_id: string;
          qr_code_key: string;
          event_type: 'scan' | 'feedback_submitted' | 'review_copied' | 'google_redirect';
          source: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          hotel_id: string;
          qr_code_key: string;
          event_type: 'scan' | 'feedback_submitted' | 'review_copied' | 'google_redirect';
          source?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          hotel_id?: string;
          qr_code_key?: string;
          event_type?: 'scan' | 'feedback_submitted' | 'review_copied' | 'google_redirect';
          source?: string | null;
          user_agent?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'qr_analytics_hotel_id_fkey';
            columns: ['hotel_id'];
            isOneToOne: false;
            referencedRelation: 'hotels';
            referencedColumns: ['id'];
          }
        ];
      };
      admin_users: {
        Row: {
          id: string;
          hotel_id: string;
          email: string;
          full_name: string | null;
          role: 'owner' | 'manager' | 'staff';
          is_active: boolean;
          last_login_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          hotel_id: string;
          email: string;
          full_name?: string | null;
          role?: 'owner' | 'manager' | 'staff';
          is_active?: boolean;
          last_login_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          hotel_id?: string;
          email?: string;
          full_name?: string | null;
          role?: 'owner' | 'manager' | 'staff';
          is_active?: boolean;
          last_login_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'admin_users_hotel_id_fkey';
            columns: ['hotel_id'];
            isOneToOne: false;
            referencedRelation: 'hotels';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type HotelRow = Database['public']['Tables']['hotels']['Row'];
export type GuestFeedbackRow = Database['public']['Tables']['guests_feedback']['Row'];
export type GeneratedReviewRow = Database['public']['Tables']['generated_reviews']['Row'];
export type QRAnalyticsRow = Database['public']['Tables']['qr_analytics']['Row'];
export type AdminUserRow = Database['public']['Tables']['admin_users']['Row'];
