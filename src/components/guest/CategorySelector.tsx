import React from 'react';
import { EXPERIENCE_CATEGORIES } from '../../data/defaultData';
import {
  BedDouble,
  UtensilsCrossed,
  Users,
  Sparkles,
  MapPin,
  HeartHandshake,
  ThumbsUp,
  Check,
} from 'lucide-react';

interface CategorySelectorProps {
  selections: Record<string, string[]>;
  onChange: (categoryKey: string, optionLabel: string) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  roomQuality: <BedDouble className="w-4 h-4 text-[#C29043]" />,
  foodDining: <UtensilsCrossed className="w-4 h-4 text-[#C29043]" />,
  staffBehaviour: <Users className="w-4 h-4 text-[#C29043]" />,
  cleanliness: <Sparkles className="w-4 h-4 text-[#C29043]" />,
  location: <MapPin className="w-4 h-4 text-[#C29043]" />,
  hospitality: <HeartHandshake className="w-4 h-4 text-[#C29043]" />,
  overall: <ThumbsUp className="w-4 h-4 text-[#C29043]" />,
};

export const CategorySelector: React.FC<CategorySelectorProps> = ({ selections, onChange }) => {
  return (
    <div className="space-y-4">
      {EXPERIENCE_CATEGORIES.map((category) => {
        const selectedForCategory = selections[category.id] || [];

        return (
          <div
            key={category.id}
            className="p-3.5 sm:p-4 rounded-2xl bg-[#FAF6EF] border border-[#E2D9C8] shadow-xs"
          >
            {/* Category Title & Badge */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#EFE8DC] border border-[#E2D9C8]">
                  {ICON_MAP[category.id] || <Sparkles className="w-4 h-4 text-[#C29043]" />}
                </span>
                <span className="font-serif text-sm font-bold text-[#14243B] tracking-wide">{category.label}</span>
              </div>
              {selectedForCategory.length > 0 && (
                <span className="text-[11px] font-sans font-semibold px-2 py-0.5 rounded-full bg-[#EFE8DC] text-[#A67C37] border border-[#C29043]/30">
                  {selectedForCategory.length} selected
                </span>
              )}
            </div>

            {/* Chips */}
            <div className="flex flex-wrap gap-2">
              {category.options.map((opt) => {
                const isSelected = selectedForCategory.includes(opt.label);

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange(category.id, opt.label)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 min-h-[38px] active:scale-95 focus:outline-none font-sans ${
                      isSelected
                        ? 'bg-[#14243B] text-white shadow-xs border border-[#C29043]/40'
                        : opt.sentiment === 'negative'
                        ? 'bg-rose-50/70 text-rose-800 border border-rose-200 hover:bg-rose-100'
                        : 'bg-[#EFE8DC] text-[#14243B] border border-[#E2D9C8] hover:bg-[#E7DFD0]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] text-[#DFBE82]" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
