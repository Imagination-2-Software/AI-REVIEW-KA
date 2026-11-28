import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Shield,
  MessageSquare,
  Building2,
  Lock,
} from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { useFeedback } from '../../context/FeedbackContext';
import { useToast } from '../../context/ToastContext';
import { GuestHeader } from '../../components/guest/GuestHeader';
import { StarRating } from '../../components/guest/StarRating';
import { CategorySelector } from '../../components/guest/CategorySelector';
import { LanguageSelector } from '../../components/guest/LanguageSelector';
import { ReviewGeneratorCard } from '../../components/guest/ReviewGeneratorCard';
import { Button } from '../../components/common/Button';
import { StarRatingValue, ReviewLanguage } from '../../types';
import { geminiService } from '../../services/ai/geminiService';
import { qrService } from '../../services/qr/qrService';

type StepNumber = 1 | 2 | 3 | 4;

export const ReviewPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { profile, settings, supabaseHotelId } = useHotel();
  const {
    recordScan,
    submitFeedback,
    getRemoteFeedbackId,
    setRemoteReviewId,
    saveGeneratedReviewRecord,
    recordGoogleRedirect,
    recordCopiedReview,
  } = useFeedback();
  const { showToast } = useToast();

  const sourceParam = searchParams.get('source') || 'Direct';

  // Record QR scan on initial mount
  useEffect(() => {
    recordScan(sourceParam || 'hotel');
  }, []);

  // Flow State
  const [currentStep, setCurrentStep] = useState<StepNumber>(1);
  const [rating, setRating] = useState<StarRatingValue | 0>(0);
  const [ratingError, setRatingError] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Record<string, string[]>>({});
  const [customComment, setCustomComment] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<ReviewLanguage>(profile.defaultLanguage || 'en');

  // AI Generation State
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStepText, setLoadingStepText] = useState('');
  const [generatedReview, setGeneratedReview] = useState('');
  const [hasCopied, setHasCopied] = useState(false);
  const [variationIndex, setVariationIndex] = useState(0);
  const [savedFeedbackId, setSavedFeedbackId] = useState<string | null>(null);

  // Toggle Category Option
  const handleCategoryToggle = (categoryKey: string, optionLabel: string) => {
    setSelectedCategories((prev) => {
      const currentList = prev[categoryKey] || [];
      const updated = currentList.includes(optionLabel)
        ? currentList.filter((item) => item !== optionLabel)
        : [...currentList, optionLabel];
      return { ...prev, [categoryKey]: updated };
    });
  };

  // Step 2 Validation
  const handleProceedFromRating = () => {
    if (!rating) {
      setRatingError('Please select a rating to continue.');
      return;
    }
    setRatingError('');
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Generate Review (Step 3 -> Step 4)
  const handleGenerateReview = async () => {
    setCurrentStep(4);
    setIsGenerating(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const result = await geminiService.generateReview(
        {
          hotelName: profile.name,
          rating: (rating || 5) as StarRatingValue,
          categories: selectedCategories,
          customComment,
          language: selectedLanguage,
          tone: settings.reviewTone,
          length: settings.reviewLength,
          variationSeed: variationIndex,
          supabaseHotelId,
          qrSource: 'Hotel Official QR',
        },
        (step) => setLoadingStepText(step)
      );

      setGeneratedReview(result.review);

      // Instantly copy generated review to clipboard
      const autoCopied = await qrService.copyToClipboard(result.review);
      if (autoCopied) {
        setHasCopied(true);
        showToast('Review generated & copied to clipboard! Ready to paste on Google.', 'success');
      }

      // Persist feedback submission to local state (and Supabase only if Edge Function did not persist)
      const feedbackId = submitFeedback(
        {
          rating: (rating || 5) as StarRatingValue,
          categories: selectedCategories,
          customComment: customComment.trim() || undefined,
          language: selectedLanguage,
          generatedReview: result.review,
          qrSource: 'Hotel Official QR',
          copiedReview: autoCopied,
          clickedGoogleRedirect: false,
        },
        {
          persistedByEdgeFunction: result.source === 'gemini-edge-function',
          remoteFeedbackId: result.feedbackId,
          remoteReviewId: result.reviewId,
        }
      );

      setSavedFeedbackId(feedbackId);
    } catch (err) {
      console.error('Failed to generate review:', err);
      showToast('Could not generate review. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Regenerate Review (Variation)
  const handleRegenerate = async () => {
    const nextSeed = variationIndex + 1;
    setVariationIndex(nextSeed);
    setIsGenerating(true);

    try {
      const existingRemoteFeedbackId = savedFeedbackId
        ? getRemoteFeedbackId(savedFeedbackId)
        : undefined;

      const result = await geminiService.generateReview(
        {
          hotelName: profile.name,
          rating: (rating || 5) as StarRatingValue,
          categories: selectedCategories,
          customComment,
          language: selectedLanguage,
          tone: settings.reviewTone,
          length: settings.reviewLength,
          variationSeed: nextSeed,
          supabaseHotelId,
          feedbackId: existingRemoteFeedbackId ?? null,
        },
        (step) => setLoadingStepText(step)
      );

      setGeneratedReview(result.review);
      const autoCopied = await qrService.copyToClipboard(result.review);
      if (savedFeedbackId) {
        if (result.source === 'gemini-edge-function' && result.reviewId) {
          setRemoteReviewId(savedFeedbackId, result.reviewId);
        } else {
          saveGeneratedReviewRecord(
            savedFeedbackId,
            result.review,
            (rating || 5) as StarRatingValue,
            selectedLanguage,
            { wasCopied: autoCopied }
          );
        }
      }
      if (autoCopied) {
        setHasCopied(true);
        if (savedFeedbackId) {
          recordCopiedReview(savedFeedbackId);
        }
        showToast('New variation generated & copied to clipboard!', 'success');
      } else {
        showToast('New natural variation generated!', 'info');
      }
    } catch {
      showToast('Regeneration failed', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Copy Review Text
  const handleCopyReview = async () => {
    if (!generatedReview) return;
    const success = await qrService.copyToClipboard(generatedReview);
    if (success) {
      setHasCopied(true);
      if (savedFeedbackId) {
        recordCopiedReview(savedFeedbackId);
      }
      showToast('Review copied to clipboard!', 'success');
      setTimeout(() => setHasCopied(false), 2500);
    } else {
      showToast('Failed to copy. Please select and copy manually.', 'error');
    }
  };

  // Post on Google New Tab Redirect (must keep window.open synchronous for mobile browsers)
  const handlePostOnGoogle = () => {
    const DIRECT_GOOGLE_REVIEW_POPUP_URL =
      'https://www.google.com/search?kgmid=/g/11p31zm94t&hl=en-IN&q=Hotel+Kashi+Anupam&shem=dlvs1,epsd1,esd2e,rimspwouoe,sdpie&shndl=17&kgs=6ddbef3df0fc6bbe#lrd=0x398e2f2526a66a83:0x7465c0f5deb284a,3,,,,';
    const configuredUrl = profile.googleReviewUrl?.trim();
    const targetUrl =
      !configuredUrl ||
      configuredUrl.includes('ChIJKashiAnupamVaranasiOfficial') ||
      configuredUrl === 'https://share.google/mjYNNgb56M3WUDPhf'
        ? DIRECT_GOOGLE_REVIEW_POPUP_URL
        : configuredUrl;

    // Fire clipboard copy without awaiting so user-gesture token is preserved on mobile
    if (generatedReview) {
      qrService
        .copyToClipboard(generatedReview)
        .then((copied) => {
          if (copied) {
            setHasCopied(true);
            if (savedFeedbackId) {
              recordCopiedReview(savedFeedbackId);
            }
          }
        })
        .catch(() => {});
    }

    if (savedFeedbackId) {
      recordGoogleRedirect(savedFeedbackId, {
        text: generatedReview,
        rating: (rating || 5) as StarRatingValue,
        language: selectedLanguage,
      });
    }

    // Open Google review popup URL synchronously inside click handler
    const openedTab = window.open(targetUrl, '_blank');
    if (openedTab) {
      openedTab.opener = null;
      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#2563EB', '#142D4E', '#16A34A', '#F59E0B'],
        });
      } catch {
        // Confetti fallback
      }
      showToast('Review copied! Select your stars & paste it in the new Google tab.', 'success');
      setTimeout(() => {
        navigate('/review/success');
      }, 1200);
    } else {
      // Mobile in-app browser / popup blocker fallback: navigate directly in same tab
      window.location.assign(targetUrl);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#14243B] flex flex-col justify-between selection:bg-[#C29043] selection:text-white">
      {/* Hotel Branded Header */}
      <GuestHeader
        hotelName={profile.name}
        address={`${profile.address}, Varanasi`}
        logoUrl={profile.logoUrl}
      />

      {/* Main Flow Container */}
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-6 sm:py-8 flex flex-col justify-center">
        {/* Step Indicator (Steps 2-4) */}
        {currentStep > 1 && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-xs font-semibold text-[#5C5549] mb-2 px-1 font-sans">
              <span className="opacity-80">Step {currentStep - 1} of 3</span>
              <span className="text-[#14243B] font-bold tracking-wide">
                {currentStep === 2 && 'Overall Rating'}
                {currentStep === 3 && 'Experience Details'}
                {currentStep === 4 && 'AI Review'}
              </span>
            </div>
            <div className="w-full bg-[#E2D9C8] h-1.5 rounded-full overflow-hidden">
              <motion.div
                className="bg-[#C29043] h-full rounded-full"
                initial={{ width: '0%' }}
                animate={{
                  width:
                    currentStep === 2 ? '33%' : currentStep === 3 ? '66%' : '100%',
                }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* ================= SCREEN 1: WELCOME SCREEN ================= */}
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-gradient-to-b from-[#FAF6EF] to-[#F5EFE6] rounded-3xl p-6 sm:p-8 border-2 border-[#C29043]/30 shadow-luxury text-center space-y-6 relative overflow-hidden"
            >
              {/* Decorative Corner Accents */}
              <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C29043]/40 rounded-tl-sm pointer-events-none" />
              <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C29043]/40 rounded-tr-sm pointer-events-none" />
              <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#C29043]/40 rounded-bl-sm pointer-events-none" />
              <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#C29043]/40 rounded-br-sm pointer-events-none" />

              {/* Hotel Graphic Badge */}
              <div className="mx-auto w-22 h-22 rounded-2xl bg-white flex items-center justify-center shadow-xs border border-[#E2D9C8] p-2 overflow-hidden">
                <img
                  src={profile.logoUrl || '/Kashi Anupam Hotel Luxury Logo.png'}
                  alt={profile.name}
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <span className="text-[10px] font-bold text-[#C29043] uppercase tracking-[0.2em] block mb-1">
                  KASHI ANUPAM HOTEL
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14243B] tracking-tight">
                  Thank You for Choosing Us!
                </h2>
                <p className="text-xs sm:text-sm text-[#5C5549]/85 mt-2.5 leading-relaxed font-sans">
                  We hope you had a peaceful and memorable stay in Varanasi. Your genuine experience helps us maintain our sacred tradition of hospitality.
                </p>
              </div>

              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="xl"
                  onClick={() => setCurrentStep(2)}
                  className="w-full bg-[#14243B] hover:bg-[#0F1D2F] font-bold shadow-md hover:shadow-lg text-white border border-[#C29043]/30 tracking-wide"
                  rightIcon={<ArrowRight className="w-4 h-4 ml-1 text-[#DFBE82]" />}
                >
                  Share Your Experience
                </Button>
              </div>

              <div className="pt-2 border-t border-[#E2D9C8] flex items-center justify-center gap-1.5 text-xs text-[#5C5549]/80 font-sans">
                <Shield className="w-4 h-4 text-[#C29043] shrink-0" />
                <span>Your feedback helps us improve our hospitality.</span>
              </div>
            </motion.div>
          )}

          {/* ================= SCREEN 2: RATING SELECTION ================= */}
          {currentStep === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-gradient-to-b from-[#FAF6EF] to-[#F5EFE6] rounded-3xl p-6 sm:p-8 border-2 border-[#C29043]/30 shadow-luxury text-center space-y-6 relative overflow-hidden"
            >
              {/* Decorative Corner Accents */}
              <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C29043]/40 rounded-tl-sm pointer-events-none" />
              <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C29043]/40 rounded-tr-sm pointer-events-none" />

              <div>
                <span className="text-[10px] font-bold text-[#C29043] uppercase tracking-[0.2em] block mb-1">
                  Step 1 of 3
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14243B] tracking-tight">
                  How was your experience with us?
                </h2>
                <p className="text-xs text-[#5C5549]/80 mt-1.5 font-sans">
                  Select a star rating that best reflects your stay at Kashi Anupam Hotel.
                </p>
              </div>

              {/* 5 Interactive Stars */}
              <StarRating
                value={rating}
                onChange={(newRating) => {
                  setRating(newRating);
                  setRatingError('');
                }}
                error={ratingError}
              />

              <div className="pt-4 flex items-center gap-3">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setCurrentStep(1)}
                  className="w-1/3 border-[#E2D9C8] text-[#5C5549] hover:bg-[#EFE8DC]"
                >
                  Back
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleProceedFromRating}
                  className="w-2/3 bg-[#14243B] hover:bg-[#0F1D2F] font-bold text-white border border-[#C29043]/30 tracking-wide"
                  rightIcon={<ChevronRight className="w-4 h-4 ml-1 text-[#DFBE82]" />}
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {/* ================= SCREEN 3: EXPERIENCE DETAILS ================= */}
          {currentStep === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              <div className="bg-[#FAF6EF] p-5 rounded-3xl border border-[#E2D9C8] shadow-xs text-center">
                <span className="text-[10px] font-bold text-[#C29043] uppercase tracking-[0.2em] block mb-1">
                  Step 2 of 3
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#14243B]">
                  What stood out during your stay?
                </h2>
                <p className="text-xs text-[#5C5549]/80 mt-1 font-sans">
                  Tap the details that accurately reflect your experience.
                </p>
              </div>

              {/* Language Selector */}
              <div className="bg-[#FAF6EF] p-4 rounded-2xl border border-[#E2D9C8] shadow-xs">
                <LanguageSelector
                  value={selectedLanguage}
                  onChange={setSelectedLanguage}
                />
              </div>

              {/* Category Options Chips */}
              <CategorySelector
                selections={selectedCategories}
                onChange={handleCategoryToggle}
              />

              {/* Optional Text Field */}
              <div className="bg-[#FAF6EF] p-4 rounded-2xl border border-[#E2D9C8] shadow-xs space-y-2">
                <label className="text-xs font-bold text-[#14243B] flex items-center gap-1.5 font-serif">
                  <MessageSquare className="w-3.5 h-3.5 text-[#C29043]" />
                  <span>Tell us more about your experience... (Optional)</span>
                </label>
                <textarea
                  value={customComment}
                  onChange={(e) => setCustomComment(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Mention anything specific: favorite food item, helpful staff member, cleanliness, or suggestions..."
                  className="w-full p-3 rounded-xl border border-[#E2D9C8] bg-white/70 text-xs text-[#14243B] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#C29043]/30 focus:border-[#C29043] placeholder-[#7C7467]/60"
                />
              </div>

              {/* Navigation CTAs */}
              <div className="flex items-center gap-3 pt-2">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setCurrentStep(2)}
                  className="w-1/3 border-[#E2D9C8] text-[#5C5549] hover:bg-[#EFE8DC]"
                >
                  Back
                </Button>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleGenerateReview}
                  className="w-2/3 bg-[#14243B] hover:bg-[#0F1D2F] font-bold shadow-md text-white border border-[#C29043]/30 tracking-wide"
                  rightIcon={<Sparkles className="w-4 h-4 ml-1 text-[#DFBE82]" />}
                >
                  Generate My Review
                </Button>
              </div>
            </motion.div>
          )}

          {/* ================= SCREEN 4: AI REVIEW GENERATOR ================= */}
          {currentStep === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              <ReviewGeneratorCard
                isLoading={isGenerating}
                loadingStepText={loadingStepText}
                generatedReview={generatedReview}
                rating={(rating || 5) as StarRatingValue}
                onReviewChange={setGeneratedReview}
                onRegenerate={handleRegenerate}
                onCopy={handleCopyReview}
                onPostToGoogle={handlePostOnGoogle}
                googleReviewUrl={profile.googleReviewUrl}
                hasCopied={hasCopied}
              />

              {!isGenerating && (
                <div className="flex justify-center">
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="inline-flex items-center gap-1 text-xs text-[#5C5549]/80 hover:text-[#14243B] py-2 transition font-medium"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Change my selected options</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Guest Footer */}
      <footer className="py-4 text-center text-[11px] text-[#7C7467]/80 border-t border-[#E2D9C8] bg-[#FAF6EF]">
        <p className="font-serif">© {new Date().getFullYear()} {profile.name} • Ashapur Road, Varanasi</p>
      </footer>
    </div>
  );
};
