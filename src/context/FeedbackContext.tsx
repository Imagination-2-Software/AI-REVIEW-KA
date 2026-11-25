import React, { createContext, useContext, useState, useEffect } from 'react';
import { FeedbackSubmission, QRCodeData } from '../types';
import { localStorageService } from '../services/storage/localStorageService';
import { qrService } from '../services/qr/qrService';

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

export const FeedbackProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [submissions, setSubmissions] = useState<FeedbackSubmission[]>(() =>
    localStorageService.getFeedback()
  );
  const [qrCodes, setQrCodes] = useState<QRCodeData[]>(() =>
    localStorageService.getQRCodes()
  );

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

  const submitFeedback = (data: Omit<FeedbackSubmission, 'id' | 'timestamp'>): string => {
    // Generate anonymous Guest ID
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const id = `GST-${randomNum}`;
    const newSubmission: FeedbackSubmission = {
      ...data,
      id,
      timestamp: new Date().toISOString(),
    };

    localStorageService.addFeedback(newSubmission);
    setSubmissions((prev) => [newSubmission, ...prev]);
    return id;
  };

  const hotelQR = qrCodes[0] || localStorageService.getPermanentQRCode();

  const recordScan = (sourceCode?: string) => {
    localStorageService.recordQRScan(sourceCode);
    setQrCodes(localStorageService.getQRCodes());
  };

  const recordGoogleRedirect = (feedbackId: string) => {
    localStorageService.updateFeedbackRedirect(feedbackId);
    setSubmissions((prev) =>
      prev.map((item) => (item.id === feedbackId ? { ...item, clickedGoogleRedirect: true } : item))
    );
  };

  const recordCopiedReview = (feedbackId: string) => {
    localStorageService.updateFeedbackCopied(feedbackId);
    setSubmissions((prev) =>
      prev.map((item) => (item.id === feedbackId ? { ...item, copiedReview: true } : item))
    );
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
