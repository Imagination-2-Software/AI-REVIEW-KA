import { getSupabaseClient, validateSupabaseEnv } from './supabase';

export interface SupabaseConnectionTestResult {
  envConfigured: boolean;
  clientInitialized: boolean;
  databaseReachable: boolean;
  tablesReady: boolean;
  message: string;
}

/**
 * Tests Supabase environment configuration, client initialization, and database reachability.
 * Never logs or returns sensitive URL or key values.
 */
export async function testSupabaseConnection(): Promise<SupabaseConnectionTestResult> {
  const envCheck = validateSupabaseEnv();

  if (!envCheck.isConfigured) {
    return {
      envConfigured: false,
      clientInitialized: false,
      databaseReachable: false,
      tablesReady: false,
      message: envCheck.errorMessage || 'Supabase environment variables are not configured.',
    };
  }

  try {
    const client = getSupabaseClient();
    const { error } = await client
      .from('hotels')
      .select('id', { count: 'exact', head: true });

    if (error) {
      // Postgres 42P01 / PostgREST PGRST205 means server is reachable, table not created yet
      const isMissingTable =
        error.code === '42P01' ||
        error.code === 'PGRST205' ||
        error.message.toLowerCase().includes('does not exist') ||
        error.message.toLowerCase().includes('could not find the table');

      if (isMissingTable) {
        return {
          envConfigured: true,
          clientInitialized: true,
          databaseReachable: true,
          tablesReady: false,
          message: 'Supabase client initialized and reachable, but database tables are not created yet.',
        };
      }

      return {
        envConfigured: true,
        clientInitialized: true,
        databaseReachable: false,
        tablesReady: false,
        message: `Supabase connection check failed: ${error.message}`,
      };
    }

    return {
      envConfigured: true,
      clientInitialized: true,
      databaseReachable: true,
      tablesReady: true,
      message: 'Supabase client initialized and database tables are reachable.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Supabase initialization error';
    return {
      envConfigured: true,
      clientInitialized: false,
      databaseReachable: false,
      tablesReady: false,
      message,
    };
  }
}
