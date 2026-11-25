import React, { createContext, useContext, useState, useEffect } from 'react';
import { HotelProfile, AppSettings } from '../types';
import { localStorageService } from '../services/storage/localStorageService';
import { DEFAULT_HOTEL_PROFILE, DEFAULT_APP_SETTINGS } from '../data/defaultData';

interface HotelContextValue {
  profile: HotelProfile;
  settings: AppSettings;
  updateProfile: (profile: HotelProfile) => void;
  updateSettings: (settings: AppSettings) => void;
  resetDefaults: () => void;
}

const HotelContext = createContext<HotelContextValue | undefined>(undefined);

export const HotelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<HotelProfile>(() => localStorageService.getHotelProfile());
  const [settings, setSettings] = useState<AppSettings>(() => localStorageService.getAppSettings());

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

  const updateProfile = (newProfile: HotelProfile) => {
    setProfile(newProfile);
    localStorageService.saveHotelProfile(newProfile);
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
    <HotelContext.Provider value={{ profile, settings, updateProfile, updateSettings, resetDefaults }}>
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
