import React from 'react';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { FeedbackSubmission } from '../../types';
import { Star, MessageSquare, Clock, QrCode, ExternalLink, Check, Copy } from 'lucide-react';

interface FeedbackDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  feedback: FeedbackSubmission | null;
}

export const FeedbackDetailModal: React.FC<FeedbackDetailModalProps> = ({
  isOpen,
  onClose,
  feedback,
}) => {
  if (!feedback) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Feedback Details: ${feedback.id}`}
      subtitle={`Submitted on ${new Date(feedback.timestamp).toLocaleString()}`}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Rating and Meta Highlights */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F7F9FC] rounded-2xl border border-[#E5EAF1]">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-[#172033]">{feedback.rating}.0</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= feedback.rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="primary" size="md">
              {feedback.language.toUpperCase()}
            </Badge>
            <Badge
              variant={feedback.clickedGoogleRedirect ? 'success' : 'neutral'}
              size="md"
              icon={feedback.clickedGoogleRedirect ? <Check className="w-3 h-3" /> : undefined}
            >
              {feedback.clickedGoogleRedirect ? 'Google Link Clicked' : 'No Google Click'}
            </Badge>
            {feedback.copiedReview && (
              <Badge variant="secondary" size="md" icon={<Copy className="w-3 h-3" />}>
                Copied Review
              </Badge>
            )}
          </div>
        </div>

        {/* QR Source Info */}
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <QrCode className="w-4 h-4 text-blue-600 shrink-0" />
          <span>Scanned from: <strong className="text-[#172033]">{feedback.qrSource}</strong></span>
        </div>

        {/* Selected Category Chips */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-2">
            Selected Experience Aspects
          </h4>
          <div className="space-y-2">
            {Object.entries(feedback.categories).map(([categoryKey, items]) => {
              if (!items || items.length === 0) return null;
              return (
                <div key={categoryKey} className="text-xs">
                  <span className="font-semibold text-slate-700 capitalize">
                    {categoryKey.replace(/([A-Z])/g, ' $1')}:
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    {items.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-blue-50 text-blue-800 border border-blue-100 font-medium"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Guest's custom written comment */}
        {feedback.customComment && (
          <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/70 text-xs">
            <span className="font-bold text-amber-900 block mb-1">
              Guest's Additional Comment:
            </span>
            <p className="text-amber-950 italic leading-relaxed">"{feedback.customComment}"</p>
          </div>
        )}

        {/* AI Generated Review */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              AI Generated Review Content
            </h4>
            <span className="text-[10px] text-blue-600 font-medium">Ready for Google Maps</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-[#E5EAF1] text-xs text-[#172033] leading-relaxed select-all">
            {feedback.generatedReview}
          </div>
        </div>
      </div>
    </Modal>
  );
};
