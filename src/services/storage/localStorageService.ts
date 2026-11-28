import { HotelProfile, AppSettings, QRCodeData, FeedbackSubmission, UserSession } from '../../types';
import { DEFAULT_HOTEL_PROFILE, DEFAULT_APP_SETTINGS, INITIAL_QR_CODES, PERMANENT_HOTEL_QR, INITIAL_FEEDBACK_SUBMISSIONS } from '../../data/defaultData';

const STORAGE_KEYS = {
  HOTEL_PROFILE: 'kashi_hotel_profile',
  APP_SETTINGS: 'kashi_app_settings',
  QR_CODES: 'kashi_qr_codes',
  FEEDBACK: 'kashi_feedback_submissions',
  AUTH: 'kashi_admin_auth',
};

export const localStorageService = {
  // Hotel Profile
  getHotelProfile(): HotelProfile {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.HOTEL_PROFILE);
      if (!data) return DEFAULT_HOTEL_PROFILE;
      const parsed = JSON.parse(data);
      const isOldPlaceholder =
        !parsed.googleReviewUrl ||
        parsed.googleReviewUrl.includes('ChIJKashiAnupamVaranasiOfficial') ||
        parsed.googleReviewUrl === 'https://share.google/mjYNNgb56M3WUDPhf';
      const resolvedProfile = {
        ...DEFAULT_HOTEL_PROFILE,
        ...parsed,
        googleReviewUrl: isOldPlaceholder ? DEFAULT_HOTEL_PROFILE.googleReviewUrl : parsed.googleReviewUrl,
        logoUrl: parsed.logoUrl || DEFAULT_HOTEL_PROFILE.logoUrl,
      };
      if (isOldPlaceholder) {
        localStorage.setItem(STORAGE_KEYS.HOTEL_PROFILE, JSON.stringify(resolvedProfile));
      }
      return resolvedProfile;
    } catch {
      return DEFAULT_HOTEL_PROFILE;
    }
  },

  saveHotelProfile(profile: HotelProfile): void {
    localStorage.setItem(STORAGE_KEYS.HOTEL_PROFILE, JSON.stringify(profile));
    window.dispatchEvent(new Event('kashi_hotel_profile_updated'));
  },

  // App Settings
  getAppSettings(): AppSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.APP_SETTINGS);
      return data ? JSON.parse(data) : DEFAULT_APP_SETTINGS;
    } catch {
      return DEFAULT_APP_SETTINGS;
    }
  },

  saveAppSettings(settings: AppSettings): void {
    localStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(settings));
    window.dispatchEvent(new Event('kashi_app_settings_updated'));
  },

  // Single Permanent Hotel QR Code
  getPermanentQRCode(): QRCodeData {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.QR_CODES);
      if (data) {
        const parsed = JSON.parse(data);
        const item = Array.isArray(parsed) ? parsed[0] : parsed;
        if (item) {
          return {
            ...PERMANENT_HOTEL_QR,
            ...item,
            id: 'kashi-hotel-official-qr',
            name: 'Kashi Anupam Hotel Official QR Code',
            targetPath: '/review',
            code: 'hotel',
            isActive: true,
          };
        }
      }
      return PERMANENT_HOTEL_QR;
    } catch {
      return PERMANENT_HOTEL_QR;
    }
  },

  getQRCodes(): QRCodeData[] {
    return [this.getPermanentQRCode()];
  },

  savePermanentQRCode(qr: QRCodeData): void {
    const safeQR: QRCodeData = {
      ...qr,
      id: 'kashi-hotel-official-qr',
      targetPath: '/review',
      code: 'hotel',
      isActive: true,
    };
    localStorage.setItem(STORAGE_KEYS.QR_CODES, JSON.stringify([safeQR]));
    window.dispatchEvent(new Event('kashi_qr_codes_updated'));
  },

  saveQRCodes(qrCodes: QRCodeData[]): void {
    const qr = qrCodes && qrCodes.length > 0 ? qrCodes[0] : PERMANENT_HOTEL_QR;
    this.savePermanentQRCode(qr);
  },

  recordQRScan(_sourceCode?: string): void {
    try {
      const qr = this.getPermanentQRCode();
      const updated: QRCodeData = {
        ...qr,
        scansCount: (qr.scansCount || 0) + 1,
      };
      this.savePermanentQRCode(updated);
    } catch (e) {
      console.warn('Failed to record QR scan:', e);
    }
  },

  // Feedback Submissions
  getFeedback(): FeedbackSubmission[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FEEDBACK);
      return data ? JSON.parse(data) : INITIAL_FEEDBACK_SUBMISSIONS;
    } catch {
      return INITIAL_FEEDBACK_SUBMISSIONS;
    }
  },

  saveFeedback(list: FeedbackSubmission[]): void {
    localStorage.setItem(STORAGE_KEYS.FEEDBACK, JSON.stringify(list));
    window.dispatchEvent(new Event('kashi_feedback_updated'));
  },

  addFeedback(submission: FeedbackSubmission): void {
    const current = this.getFeedback();
    const updated = [submission, ...current];
    this.saveFeedback(updated);
  },

  updateFeedbackRedirect(feedbackId: string): void {
    const current = this.getFeedback();
    const updated = current.map((item) =>
      item.id === feedbackId ? { ...item, clickedGoogleRedirect: true } : item
    );
    this.saveFeedback(updated);
  },

  updateFeedbackCopied(feedbackId: string): void {
    const current = this.getFeedback();
    const updated = current.map((item) =>
      item.id === feedbackId ? { ...item, copiedReview: true } : item
    );
    this.saveFeedback(updated);
  },

  // Auth Session (Mock)
  getAuthSession(): UserSession {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.AUTH);
      return data ? JSON.parse(data) : { isAuthenticated: false, user: null };
    } catch {
      return { isAuthenticated: false, user: null };
    }
  },

  saveAuthSession(session: UserSession): void {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(session));
    window.dispatchEvent(new Event('kashi_auth_updated'));
  },

  clearAuthSession(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    window.dispatchEvent(new Event('kashi_auth_updated'));
  },

  // Reset to default sample demo data
  resetAllToDefault(): void {
    localStorage.setItem(STORAGE_KEYS.HOTEL_PROFILE, JSON.stringify(DEFAULT_HOTEL_PROFILE));
    localStorage.setItem(STORAGE_KEYS.APP_SETTINGS, JSON.stringify(DEFAULT_APP_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.QR_CODES, JSON.stringify(INITIAL_QR_CODES));
    localStorage.setItem(STORAGE_KEYS.FEEDBACK, JSON.stringify(INITIAL_FEEDBACK_SUBMISSIONS));
    window.dispatchEvent(new Event('kashi_data_reset'));
  },
};
