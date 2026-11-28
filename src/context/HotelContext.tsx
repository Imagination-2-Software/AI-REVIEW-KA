import React, { createContext, useContext, useState, useEffect } from 'react';
import { HotelProfile, AppSettings } from '../types';
import { localStorageService } from '../services/storage/localStorageService';
import { DEFAULT_HOTEL_PROFILE, DEFAULT_APP_SETTINGS } from '../data/defaultData';
import { isSupabaseConfigured } from '../lib/supabase';
import { hotelsService } from '../services/supabase/hotels.service';
import type { HotelRow } from '../types/database.types';

interface HotelContextValue {
  profile: HotelProfile;
  settings: AppSettings;
  supabaseHotelId: string | null;
  updateProfile: (profile: HotelProfile) => void;
  updateSettings: (settings: AppSettings) => void;
  resetDefaults: () => void;
}

const HotelContext = createContext<HotelContextValue | undefined>(undefined);

function mapHotelRowToProfile(row: HotelRow, fallback: HotelProfile): HotelProfile {
  return {
    name: row.name || fallback.name,
    tagline: row.tagline ?? fallback.tagline,
    address: row.address ?? fallback.address,
    city: row.city ?? fallback.city,
    state: row.state ?? fallback.state,
    pincode: row.pincode ?? fallback.pincode,
    phone: row.phone ?? fallback.phone,
    email: row.email ?? fallback.email,
    websiteUrl: row.website_url ?? fallback.websiteUrl,
    googleReviewUrl:
      !row.google_review_url || row.google_review_url === 'https://share.google/mjYNNgb56M3WUDPhf'
        ? fallback.googleReviewUrl
        : row.google_review_url,
    defaultLanguage: row.default_language ?? fallback.defaultLanguage,
    welcomeTitle: row.welcome_title ?? fallback.welcomeTitle,
    welcomeSubtitle: row.welcome_subtitle ?? fallback.welcomeSubtitle,
    thankYouTitle: row.thank_you_title ?? fallback.thankYouTitle,
    thankYouMessage: row.thank_you_message ?? fallback.thankYouMessage,
    logoUrl: row.logo_url || fallback.logoUrl,
  };
}

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<HotelProfile>(() => localStorageService.getHotelProfile());
  const [settings, setSettings] = useState<AppSettings>(() => localStorageService.getAppSettings());
  const [supabaseHotelId, setSupabaseHotelId] = useState<string | null>(null);

  useEffect(() => {
    const handleStorageChange = () => {
      setProfile(localStorageService.getHotelProfile());
      setSettings(localStorageService.getAppSettings());
    };

    window.addEventListener('kashi_hotel_profile_updated', handleStorageChange);
    window.addEventListener('kashi_app_settings_updated', handleStorageChange);
    window.addEventListener('kashi_data_reset', handleStorageChange);

    return () => {
      window.removeEventListener('kashi_hotel_profile_updated', handleStorageChange);
      window.removeEventListener('kashi_app_settings_updated', handleStorageChange);
      window.removeEventListener('kashi_data_reset', handleStorageChange);
    };
  }, []);

  // Sync primary hotel profile from Supabase when configured
  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let cancelled = false;
    hotelsService
      .getPrimaryHotel()
      .then((row) => {
        if (cancelled || !row) return;
        setSupabaseHotelId(row.id);
        const merged = mapHotelRowToProfile(row, localStorageService.getHotelProfile());
        setProfile(merged);
        localStorageService.saveHotelProfile(merged);
      })
      .catch((err) => {
        console.warn('Supabase hotel sync skipped (using LocalStorage):', err instanceof Error ? err.message : err);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const updateProfile = (newProfile: HotelProfile) => {
    setProfile(newProfile);
    localStorageService.saveHotelProfile(newProfile);

    if (isSupabaseConfigured() && supabaseHotelId) {
      hotelsService
        .updateHotelProfile(supabaseHotelId, {
          name: newProfile.name,
          tagline: newProfile.tagline,
          address: newProfile.address,
          city: newProfile.city,
          state: newProfile.state,
          pincode: newProfile.pincode,
          phone: newProfile.phone,
          email: newProfile.email,
          website_url: newProfile.websiteUrl,
          google_review_url: newProfile.googleReviewUrl,
          default_language: newProfile.defaultLanguage,
          welcome_title: newProfile.welcomeTitle,
          welcome_subtitle: newProfile.welcomeSubtitle,
          thank_you_title: newProfile.thankYouTitle,
          thank_you_message: newProfile.thankYouMessage,
          logo_url: newProfile.logoUrl || null,
        })
        .catch((err) => {
          console.warn('Supabase hotel update failed (saved locally):', err instanceof Error ? err.message : err);
        });
    }
  };

  const updateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorageService.saveAppSettings(newSettings);
  };

  const resetDefaults = () => {
    setProfile(DEFAULT_HOTEL_PROFILE);
    setSettings(DEFAULT_APP_SETTINGS);
    localStorageService.saveHotelProfile(DEFAULT_HOTEL_PROFILE);
    localStorageService.saveAppSettings(DEFAULT_APP_SETTINGS);
  };

  return (
    <HotelContext.Provider
      value={{ profile, settings, supabaseHotelId, updateProfile, updateSettings, resetDefaults }}
    >
      {children}
    </HotelContext.Provider>
  );
};

export const useHotel = () => {
  const context = useContext(HotelContext);
  if (!context) {
    throw new Error('useHotel must be used within a HotelProvider');
  }
  return context;
};
