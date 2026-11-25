import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { StarRatingValue } from '../../types';

interface StarRatingProps {
  value: StarRatingValue | 0;
  onChange: (rating: StarRatingValue) => void;
  error?: string;
}

const RATING_LABELS: Record<StarRatingValue, { label: string; desc: string; color: string; bg: string }> = {
  1: { label: 'Poor', desc: 'Needs significant improvement', color: 'text-rose-700', bg: 'bg-rose-50/80 border-rose-200' },
  2: { label: 'Fair', desc: 'Below our usual standards', color: 'text-orange-700', bg: 'bg-orange-50/80 border-orange-200' },
  3: { label: 'Good', desc: 'Average and satisfactory', color: 'text-[#A67C37]', bg: 'bg-[#EFE8DC] border-[#C29043]/30' },
  4: { label: 'Very Good', desc: 'Pleasant and enjoyable experience', color: 'text-[#14243B]', bg: 'bg-[#EFE8DC] border-[#C29043]/40' },
  5: { label: 'Excellent', desc: 'Exceptional hospitality and comfort', color: 'text-[#14243B]', bg: 'bg-[#EFE8DC] border-[#C29043]/60' },
};

export const StarRating: React.FC<StarRatingProps> = ({ value, onChange, error }) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const activeRating = hovered !== null && hovered > 0 ? (hovered as StarRatingValue) : value > 0 ? (value as StarRatingValue) : null;

  return (
    <div className="flex flex-col items-center">
      {/* 5 Big Touch Stars */}
      <div className="flex items-center justify-center gap-2 sm:gap-3 py-2">
        {([1, 2, 3, 4, 5] as StarRatingValue[]).map((star) => {
          const isFilled = activeRating !== null && star <= activeRating;

          return (
            <motion.button
              type="button"
              key={star}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onChange(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(null)}
              className="p-2 sm:p-2.5 rounded-2xl transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 min-w-[50px] min-h-[50px] flex items-center justify-center"
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''} - ${RATING_LABELS[star].label}`}
            >
              <Star
                className={`w-9 h-9 sm:w-11 sm:h-11 transition-all duration-200 ${
                  isFilled
                    ? 'fill-amber-400 text-amber-400 drop-shadow-sm'
                    : 'text-slate-300 stroke-[1.5]'
                }`}
              />
            </motion.button>
          );
        })}
      </div>

      {/* Dynamic Rating Label */}
      <div className="h-14 flex items-center justify-center mt-1">
        {activeRating ? (
          <motion.div
            key={activeRating}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className={`px-4 py-1.5 rounded-full border text-center ${RATING_LABELS[activeRating].bg}`}
          >
            <span className={`text-sm font-bold ${RATING_LABELS[activeRating].color}`}>
              {activeRating} - {RATING_LABELS[activeRating].label}
            </span>
            <span className="text-xs text-slate-500 block">
              {RATING_LABELS[activeRating].desc}
            </span>
          </motion.div>
        ) : (
          <span className="text-xs text-slate-400 font-medium">Tap a star to rate your overall stay</span>
        )}
      </div>

      {error && <p className="text-xs text-rose-500 font-medium mt-1">{error}</p>}
    </div>
  );
};
