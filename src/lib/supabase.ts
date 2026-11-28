import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../types/database.types';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();

export interface SupabaseEnvValidation {
  isConfigured: boolean;
  hasUrl: boolean;
  hasValidUrl: boolean;
  hasAnonKey: boolean;
  missingVars: string[];
  errorMessage: string | null;
}

/**
 * Validates that required public Supabase environment variables exist and have valid format
 * without exposing any secret or credential values.
 */
export function validateSupabaseEnv(): SupabaseEnvValidation {
  const missingVars: string[] = [];
  const hasUrl = Boolean(supabaseUrl);
  const hasValidUrl = /^https?:\/\/.+/i.test(supabaseUrl);
  const hasAnonKey = Boolean(supabaseAnonKey);

  if (!hasUrl) missingVars.push('VITE_SUPABASE_URL');
  if (!hasAnonKey) missingVars.push('VITE_SUPABASE_ANON_KEY');

  let errorMessage: string | null = null;
  if (missingVars.length > 0) {
    errorMessage = `Supabase configuration incomplete. Missing environment variable(s): ${missingVars.join(', ')}. Add them to .env.local.`;
  } else if (!hasValidUrl) {
    errorMessage =
      'Invalid VITE_SUPABASE_URL format. It must be a full HTTP/HTTPS URL (e.g., https://<project-ref>.supabase.co), not just the project ID.';
  }

  const isConfigured = hasUrl && hasValidUrl && hasAnonKey;

  return {
    isConfigured,
    hasUrl,
    hasValidUrl,
    hasAnonKey,
    missingVars,
    errorMessage,
  };
}

export function isSupabaseConfigured(): boolean {
  return validateSupabaseEnv().isConfigured;
}

let cachedClient: SupabaseClient<Database> | null = null;

if (isSupabaseConfigured()) {
  try {
    cachedClient = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } catch (err) {
    console.warn(
      'Supabase client initialization skipped:',
      err instanceof Error ? err.message : 'Invalid configuration'
    );
    cachedClient = null;
  }
}

/**
 * Reusable Supabase client instance (null if .env.local credentials are missing or invalid,
 * keeping existing LocalStorage demo functionality operational).
 */
export const supabase: SupabaseClient<Database> | null = cachedClient;

/**
 * Returns the initialized Supabase client or throws a clear configuration error
 * when environment variables are missing or invalid.
 */
export function getSupabaseClient(): SupabaseClient<Database> {
  const validation = validateSupabaseEnv();
  if (!validation.isConfigured || !cachedClient) {
    throw new Error(
      validation.errorMessage ||
        'Supabase client is not initialized. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local.'
    );
  }
  return cachedClient;
}
