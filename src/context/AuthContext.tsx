import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserSession } from '../types';
import { localStorageService } from '../services/storage/localStorageService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface AuthContextValue {
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  isSupabaseAuth: boolean;
  user: UserSession['user'];
  login: (email: string, pass: string, remember: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  demoCredentials: { email: string; pass: string };
}

const DEMO_CREDENTIALS = {
  email: 'admin@kashianupam.com',
  pass: 'admin123',
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isSupabaseAuth = isSupabaseConfigured() && Boolean(supabase);

  const [session, setSession] = useState<UserSession>(() =>
    isSupabaseAuth ? { isAuthenticated: false, user: null } : localStorageService.getAuthSession()
  );
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(isSupabaseAuth);

  useEffect(() => {
    if (!isSupabaseAuth || !supabase) {
      const handleAuthChange = () => {
        setSession(localStorageService.getAuthSession());
      };
      window.addEventListener('kashi_auth_updated', handleAuthChange);
      return () => {
        window.removeEventListener('kashi_auth_updated', handleAuthChange);
      };
    }

    let active = true;

    const syncSupabaseUser = async (
      sbUser: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null,
      accessToken?: string
    ) => {
      if (!active) return;

      if (!sbUser || !sbUser.email) {
        setSession({ isAuthenticated: false, user: null });
        setIsAuthLoading(false);
        return;
      }

      let displayName =
        (typeof sbUser.user_metadata?.full_name === 'string' && sbUser.user_metadata.full_name) ||
        'Hotel Administrator';
      let roleLabel = 'Hotel Administrator';

      try {
        const { data: adminRow } = await supabase!
          .from('admin_users')
          .select('full_name, role, is_active')
          .eq('email', sbUser.email.toLowerCase())
          .maybeSingle();

        if (adminRow) {
          if (adminRow.is_active === false) {
            await supabase!.auth.signOut();
            if (active) {
              setSession({ isAuthenticated: false, user: null });
              setIsAuthLoading(false);
            }
            return;
          }
          if (adminRow.full_name) displayName = adminRow.full_name;
          if (adminRow.role) {
            roleLabel =
              adminRow.role === 'owner'
                ? 'Hotel Owner'
                : adminRow.role === 'manager'
                ? 'General Manager'
                : 'Hotel Staff';
          }
        }
      } catch {
        // Fallback to Supabase Auth metadata if admin_users row is not yet seeded
      }

      if (active) {
        setSession({
          isAuthenticated: true,
          user: {
            email: sbUser.email,
            name: displayName,
            role: roleLabel,
          },
          token: accessToken,
        });
        setIsAuthLoading(false);
      }
    };

    supabase.auth
      .getSession()
      .then(({ data }) => {
        syncSupabaseUser(data.session?.user ?? null, data.session?.access_token);
      })
      .catch(() => {
        if (active) setIsAuthLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, sbSession) => {
      syncSupabaseUser(sbSession?.user ?? null, sbSession?.access_token);
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [isSupabaseAuth]);

  const login = async (
    email: string,
    pass: string,
    _remember: boolean
  ): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = pass.trim();

    if (isSupabaseAuth && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPass,
      });

      if (error || !data.session) {
        return {
          success: false,
          error: error?.message || 'Invalid email or password.',
        };
      }

      // Best-effort update of last_login_at in admin_users
      supabase
        .from('admin_users')
        .update({ last_login_at: new Date().toISOString() })
        .eq('email', cleanEmail)
        .then(() => {});

      setSession({
        isAuthenticated: true,
        user: {
          email: data.user.email || cleanEmail,
          name:
            (typeof data.user.user_metadata?.full_name === 'string' &&
              data.user.user_metadata.full_name) ||
            'General Manager',
          role: 'Hotel Administrator',
        },
        token: data.session.access_token,
      });

      return { success: true };
    }

    // Fallback demo authentication when Supabase is not configured
    await new Promise((r) => setTimeout(r, 600));

    if (
      (cleanEmail === DEMO_CREDENTIALS.email || cleanEmail === 'admin@hotel.com') &&
      cleanPass === DEMO_CREDENTIALS.pass
    ) {
      const newSession: UserSession = {
        isAuthenticated: true,
        user: {
          email: cleanEmail,
          name: 'General Manager',
          role: 'Hotel Administrator',
        },
        token: `mock-jwt-${Date.now()}`,
      };
      setSession(newSession);
      localStorageService.saveAuthSession(newSession);
      return { success: true };
    }

    return {
      success: false,
      error: 'Invalid credentials. Please use demo credentials: admin@kashianupam.com / admin123',
    };
  };

  const logout = async () => {
    if (isSupabaseAuth && supabase) {
      await supabase.auth.signOut();
    }
    setSession({ isAuthenticated: false, user: null });
    localStorageService.clearAuthSession();
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: session.isAuthenticated,
        isAuthLoading,
        isSupabaseAuth,
        user: session.user,
        login,
        logout,
        demoCredentials: DEMO_CREDENTIALS,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within a AuthProvider');
  }
  return context;
};
