export type ReviewLanguage = 'en' | 'hi' | 'hinglish';

export type StarRatingValue = 1 | 2 | 3 | 4 | 5;

export interface CategorySelection {
  [categoryKey: string]: string[];
}

export interface HotelProfile {
  name: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email: string;
  websiteUrl: string;
  googleReviewUrl: string;
  defaultLanguage: ReviewLanguage;
  welcomeTitle: string;
  welcomeSubtitle: string;
  thankYouTitle: string;
  thankYouMessage: string;
  logoUrl?: string;
  heroImageUrl?: string;
}

export interface AppSettings {
  reviewTone: 'warm' | 'formal' | 'enthusiastic' | 'casual';
  reviewLength: 'concise' | 'balanced' | 'detailed'; // ~40, ~70, ~100 words
  allowLanguageSwitch: boolean;
  enableAiRegeneration: boolean;
  qrColor: string;
  qrBgColor: string;
  qrFrameText: string;
  showPrivacyNote: boolean;
  privacyText: string;
  requireRating: boolean;
}

export interface QRCodeData {
  id: string;
  name: string;
  placement: string;
  code: string; // source param value e.g. "reception"
  targetPath: string; // e.g. "/review?source=reception"
  fullUrl: string;
  scansCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface FeedbackSubmission {
  id: string; // Anonymous ID e.g. "GST-8492"
  timestamp: string;
  rating: StarRatingValue;
  categories: {
    roomQuality?: string[];
    foodDining?: string[];
    staffBehaviour?: string[];
    cleanliness?: string[];
    location?: string[];
    hospitality?: string[];
    overall?: string[];
    [key: string]: string[] | undefined;
  };
  customComment?: string;
  language: ReviewLanguage;
  generatedReview: string;
  editedReview?: string;
  qrSource: string; // e.g. "Reception", "Restaurant", "Room 304"
  copiedReview: boolean;
  clickedGoogleRedirect: boolean;
}

export interface QRScanLog {
  id: string;
  timestamp: string;
  qrId: string;
  source: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
}

export interface GoogleClickLog {
  id: string;
  timestamp: string;
  feedbackId: string;
  rating: StarRatingValue;
  source: string;
}

export interface UserSession {
  isAuthenticated: boolean;
  user: {
    email: string;
    name: string;
    role: string;
  } | null;
  token?: string;
}
