import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  RefreshCw,
  Copy,
  Edit3,
  ExternalLink,
  Check,
  Star,
  Info,
} from 'lucide-react';
import { Button } from '../common/Button';
import { StarRatingValue } from '../../types';

interface ReviewGeneratorCardProps {
  isLoading: boolean;
  loadingStepText: string;
  generatedReview: string;
  rating: StarRatingValue;
  onReviewChange: (updated: string) => void;
  onRegenerate: () => void;
  onCopy: () => void;
  onPostToGoogle: () => void;
  googleReviewUrl?: string;
  hasCopied: boolean;
}

export const ReviewGeneratorCard: React.FC<ReviewGeneratorCardProps> = ({
  isLoading,
  loadingStepText,
  generatedReview,
  rating,
  onReviewChange,
  onRegenerate,
  onCopy,
  onPostToGoogle,
  googleReviewUrl,
  hasCopied,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wordCount = generatedReview ? generatedReview.trim().split(/\s+/).filter(Boolean).length : 0;

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  return (
    <div className="w-full bg-[#FAF6EF] rounded-3xl border-2 border-[#C29043]/30 shadow-luxury overflow-hidden transition-all duration-300">
      {/* Top Banner */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#14243B] to-[#1F3554] text-white flex items-center justify-between border-b border-[#C29043]/30">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-xl bg-white/10 backdrop-blur-xs border border-[#C29043]/30">
            <Sparkles className="w-4 h-4 text-[#DFBE82]" />
          </div>
          <div>
            <h3 className="font-serif text-sm font-bold tracking-wide text-white">AI-Crafted Experience Review</h3>
            <p className="text-[11px] text-[#DFBE82]/80 font-sans">Formulated from your actual stay</p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[#C29043]/20 border border-[#C29043]/40 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-xs text-[#DFBE82]">
          <span>{rating}</span>
          <Star className="w-3.5 h-3.5 fill-[#DFBE82] text-[#DFBE82]" />
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12 flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="relative flex items-center justify-center">
                <div className="w-16 h-16 rounded-2xl bg-[#EFE8DC] border border-[#C29043]/30 flex items-center justify-center animate-pulse">
                  <Sparkles className="w-8 h-8 text-[#C29043] animate-spin" style={{ animationDuration: '3s' }} />
                </div>
              </div>
              <div className="space-y-1">
                <p className="font-serif text-base font-bold text-[#14243B]">{loadingStepText || 'Creating your review...'}</p>
                <p className="text-xs text-[#5C5549]/80 font-sans">Synthesizing your feedback into a natural review</p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              {/* Textarea container */}
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={generatedReview}
                  onChange={(e) => onReviewChange(e.target.value)}
                  readOnly={!isEditing}
                  rows={5}
                  className={`w-full p-4 text-sm sm:text-base leading-relaxed text-[#14243B] rounded-2xl border transition-all duration-200 resize-none focus:outline-none font-sans ${
                    isEditing
                      ? 'border-[#C29043] ring-2 ring-[#C29043]/20 bg-white shadow-inner'
                      : 'border-[#E2D9C8] bg-white/70'
                  }`}
                  placeholder="Generated review appears here..."
                />
                <div className="flex items-center justify-between text-[11px] text-[#5C5549]/80 mt-1.5 px-1 font-sans">
                  <span className="flex items-center gap-1">
                    <Info className="w-3 h-3 text-[#C29043]" />
                    {isEditing ? 'Editing enabled — type freely' : 'You can edit this review before posting'}
                  </span>
                  <span>{wordCount} words</span>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="grid grid-cols-3 gap-2 pt-1 font-sans">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onRegenerate}
                  leftIcon={<RefreshCw className="w-3.5 h-3.5 text-[#C29043]" />}
                  className="w-full text-xs border-[#E2D9C8] text-[#14243B] hover:bg-[#EFE8DC]"
                >
                  Regenerate
                </Button>

                <Button
                  type="button"
                  variant={isEditing ? 'secondary' : 'outline'}
                  size="sm"
                  onClick={() => setIsEditing(!isEditing)}
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  className={`w-full text-xs border-[#E2D9C8] ${
                    isEditing
                      ? 'bg-[#14243B] text-white border-[#14243B]'
                      : 'text-[#14243B] hover:bg-[#EFE8DC]'
                  }`}
                >
                  {isEditing ? 'Done Editing' : 'Edit Review'}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onCopy}
                  leftIcon={hasCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#5C5549]" />}
                  className={`w-full text-xs border-[#E2D9C8] ${
                    hasCopied
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                      : 'text-[#14243B] hover:bg-[#EFE8DC]'
                  }`}
                >
                  {hasCopied ? 'Copied!' : 'Copy Review'}
                </Button>
              </div>

              {/* Primary Call to Action: Post on Google */}
              <div className="pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={onPostToGoogle}
                  rightIcon={<ExternalLink className="w-4 h-4 ml-1 text-[#DFBE82]" />}
                  className="w-full bg-[#14243B] hover:bg-[#0F1D2F] font-bold shadow-md hover:shadow-lg transition-all text-white border border-[#C29043]/30 tracking-wide text-sm"
                >
                  Post on Google
                </Button>
                <p className="text-[11px] text-center text-[#5C5549]/80 mt-2 leading-tight font-sans">
                  Your review is copied to clipboard! Clicking opens Google Reviews in a new tab — just select your stars and paste it in the box.
                </p>
                {!googleReviewUrl && (
                  <p className="text-[11px] text-amber-700 text-center mt-1 font-sans">
                    Note: A Google Review URL has not been set yet in the hotel profile settings.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
