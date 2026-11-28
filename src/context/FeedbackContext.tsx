import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { FeedbackSubmission, QRCodeData, StarRatingValue } from '../types';
import { localStorageService } from '../services/storage/localStorageService';
import { isSupabaseConfigured } from '../lib/supabase';
import { useHotel } from './HotelContext';
import { useAuth } from './AuthContext';
import { feedbackService } from '../services/supabase/feedback.service';
import { reviewsService } from '../services/supabase/reviews.service';
import { analyticsService as supabaseAnalyticsService } from '../services/supabase/analytics.service';

interface FeedbackContextValue {
  submissions: FeedbackSubmission[];
  hotelQR: QRCodeData;
  qrCodes: QRCodeData[];
  submitFeedback: (feedback: Omit<FeedbackSubmission, 'id' | 'timestamp'>) => string;
  recordScan: (sourceCode?: string) => void;
  recordGoogleRedirect: (feedbackId: string) => void;
  recordCopiedReview: (feedbackId: string) => void;
  addQRCode: (name: string, placement: string, code?: string) => QRCodeData;
  toggleQRCode: (id: string) => void;
  deleteQRCode: (id: string) => void;
  resetAllData: () => void;
}

const FeedbackContext = createContext<FeedbackContextValue | undefined>(undefined);

async function computeSha256Hex(text: string): Promise<string> {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Deterministic fallback hash if subtle crypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16)}`;
}

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { supabaseHotelId } = useHotel();
  const { isAuthenticated } = useAuth();
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>(() =>
    localStorageService.getFeedback()
  );
  const [qrCodes, setQrCodes] = useState<QRCodeData[]>(() =>
    localStorageService.getQRCodes()
  );
  const remoteFeedbackIdMap = useRef<Map<string, string>>(new Map());

  useEffect(() => {
    const handleFeedbackChange = () => setSubmissions(localStorageService.getFeedback());
    const handleQRChange = () => setQrCodes(localStorageService.getQRCodes());
    const handleReset = () => {
      setSubmissions(localStorageService.getFeedback());
      setQrCodes(localStorageService.getQRCodes());
    };

    window.addEventListener('kashi_feedback_updated', handleFeedbackChange);
    window.addEventListener('kashi_qr_codes_updated', handleQRChange);
    window.addEventListener('kashi_data_reset', handleReset);

    return () => {
      window.removeEventListener('kashi_feedback_updated', handleFeedbackChange);
      window.removeEventListener('kashi_qr_codes_updated', handleQRChange);
      window.removeEventListener('kashi_data_reset', handleReset);
    };
  }, []);

  // Sync live feedback & scan counts from Supabase when authenticated admin & hotelId are ready
  useEffect(() => {
    if (!isSupabaseConfigured() || !supabaseHotelId || !isAuthenticated) return;

    let cancelled = false;
    Promise.all([
      feedbackService.listFeedback({ hotelId: supabaseHotelId, limit: 100 }),
      reviewsService.listRecentReviews(supabaseHotelId, 100),
      supabaseAnalyticsService.getEventCounts(supabaseHotelId),
    ])
      .then(([remoteFeedback, remoteReviews, counts]) => {
        if (cancelled) return;

        if (remoteFeedback.length > 0) {
          const reviewByFeedbackId = new Map<string, string>();
          remoteReviews.forEach((r) => {
            if (r.feedback_id) reviewByFeedbackId.set(r.feedback_id, r.review_text);
          });

          const mapped: FeedbackSubmission[] = remoteFeedback.map((row) => ({
            id: row.guest_code || row.id,
            rating: Math.min(5, Math.max(1, row.rating)) as StarRatingValue,
            categories:
              typeof row.categories === 'object' && row.categories !== null && !Array.isArray(row.categories)
                ? (row.categories as Record<string, string[]>)
                : {},
            customComment: row.custom_comment ?? undefined,
            language: row.language,
            generatedReview: reviewByFeedbackId.get(row.id) || '',
            qrSource: row.qr_source || 'Hotel Official QR',
            timestamp: row.created_at,
            copiedReview: row.copied_review,
            clickedGoogleRedirect: row.clicked_google_redirect,
          }));

          remoteFeedback.forEach((row) => {
            if (row.guest_code) {
              remoteFeedbackIdMap.current.set(row.guest_code, row.id);
            }
          });

          setSubmissions(mapped);
        }

        if (counts.totalScans > 0) {
          setQrCodes((prev) =>
            prev.map((qr, idx) => (idx === 0 ? { ...qr, scansCount: counts.totalScans } : qr))
          );
        }
      })
      .catch((err) => {
        console.warn('Supabase feedback sync skipped (using LocalStorage):', err instanceof Error ? err.message : err);
      });

    return () => {
      cancelled = true;
    };
  }, [supabaseHotelId, isAuthenticated]);

  const submitFeedback = (data: Omit<FeedbackSubmission, 'id' | 'timestamp'>): string => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const id = `GST-${randomNum}`;
    const newSubmission: FeedbackSubmission = {
      ...data,
      id,
      timestamp: new Date().toISOString(),
    };

    localStorageService.addFeedback(newSubmission);
    setSubmissions((prev) => [newSubmission, ...prev]);

    if (isSupabaseConfigured() && supabaseHotelId) {
      feedbackService
        .submitFeedback({
          hotel_id: supabaseHotelId,
          guest_code: id,
          rating: data.rating,
          categories: data.categories,
          custom_comment: data.customComment ?? null,
          language: data.language,
          qr_source: data.qrSource || 'Hotel Official QR',
          copied_review: data.copiedReview,
          clicked_google_redirect: data.clickedGoogleRedirect,
        })
        .then(async (savedRow) => {
          remoteFeedbackIdMap.current.set(id, savedRow.id);

          if (data.generatedReview) {
            const reviewHash = await computeSha256Hex(data.generatedReview);
            await reviewsService
              .saveGeneratedReview({
                hotel_id: supabaseHotelId,
                feedback_id: savedRow.id,
                review_text: data.generatedReview,
                review_hash: reviewHash,
                language: data.language,
                rating: data.rating,
                was_copied: data.copiedReview,
                posted_to_google: data.clickedGoogleRedirect,
              })
              .catch(() => {
                // Ignore duplicate hash collision on background log
              });
          }

          await supabaseAnalyticsService.recordEvent({
            hotel_id: supabaseHotelId,
            qr_code_key: 'hotel',
            event_type: 'feedback_submitted',
            source: data.qrSource || 'Hotel Official QR',
            user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
          });
        })
        .catch((err) => {
          console.warn('Supabase feedback save skipped (saved locally):', err instanceof Error ? err.message : err);
        });
    }

    return id;
  };

  const hotelQR = qrCodes[0] || localStorageService.getPermanentQRCode();

  const recordScan = (sourceCode?: string) => {
    localStorageService.recordQRScan(sourceCode);
    setQrCodes(localStorageService.getQRCodes());

    if (isSupabaseConfigured() && supabaseHotelId) {
      supabaseAnalyticsService
        .recordEvent({
          hotel_id: supabaseHotelId,
          qr_code_key: 'hotel',
          event_type: 'scan',
          source: sourceCode || 'hotel',
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        })
        .catch((err) => {
          console.warn('Supabase scan event skipped:', err instanceof Error ? err.message : err);
        });
    }
  };

  const recordGoogleRedirect = (feedbackId: string) => {
    localStorageService.updateFeedbackRedirect(feedbackId);
    setSubmissions((prev) =>
      prev.map((item) => (item.id === feedbackId ? { ...item, clickedGoogleRedirect: true } : item))
    );

    if (isSupabaseConfigured() && supabaseHotelId) {
      const remoteId = remoteFeedbackIdMap.current.get(feedbackId);
      if (remoteId) {
        feedbackService
          .updateFeedbackFlags(remoteId, { clicked_google_redirect: true })
          .catch(() => {});
      }
      supabaseAnalyticsService
        .recordEvent({
          hotel_id: supabaseHotelId,
          qr_code_key: 'hotel',
          event_type: 'google_redirect',
          source: feedbackId,
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        })
        .catch(() => {});
    }
  };

  const recordCopiedReview = (feedbackId: string) => {
    localStorageService.updateFeedbackCopied(feedbackId);
    setSubmissions((prev) =>
      prev.map((item) => (item.id === feedbackId ? { ...item, copiedReview: true } : item))
    );

    if (isSupabaseConfigured() && supabaseHotelId) {
      const remoteId = remoteFeedbackIdMap.current.get(feedbackId);
      if (remoteId) {
        feedbackService
          .updateFeedbackFlags(remoteId, { copied_review: true })
          .catch(() => {});
      }
      supabaseAnalyticsService
        .recordEvent({
          hotel_id: supabaseHotelId,
          qr_code_key: 'hotel',
          event_type: 'review_copied',
          source: feedbackId,
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
        })
        .catch(() => {});
    }
  };

  const addQRCode = (_name: string, _placement: string, _code?: string): QRCodeData => {
    return hotelQR;
  };

  const toggleQRCode = (_id: string) => {
    // Permanent hotel QR remains active
  };

  const deleteQRCode = (_id: string) => {
    // Prevent accidental QR deletion: permanent hotel QR cannot be deleted
  };

  const resetAllData = () => {
    localStorageService.resetAllToDefault();
    setSubmissions(localStorageService.getFeedback());
    setQrCodes(localStorageService.getQRCodes());
  };

  return (
    <FeedbackContext.Provider
      value={{
        submissions,
        hotelQR,
        qrCodes,
        submitFeedback,
        recordScan,
        recordGoogleRedirect,
        recordCopiedReview,
        addQRCode,
        toggleQRCode,
        deleteQRCode,
        resetAllData,
      }}
    >
      {children}
    </FeedbackContext.Provider>
  );
};

export const useFeedback = () => {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return context;
};
