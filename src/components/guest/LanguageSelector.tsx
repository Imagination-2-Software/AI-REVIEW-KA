import React from 'react';
import { ReviewLanguage } from '../../types';
import { Check } from 'lucide-react';

interface LanguageSelectorProps {
  value: ReviewLanguage;
  onChange: (lang: ReviewLanguage) => void;
}

const LANGUAGES: { id: ReviewLanguage; label: string; sub: string; flag: string }[] = [
  { id: 'en', label: 'English', sub: 'Natural and professional', flag: '🇬🇧' },
  { id: 'hinglish', label: 'Hinglish', sub: 'Desi conversational style', flag: '🇮🇳' },
  { id: 'hi', label: 'हिंदी', sub: 'शुद्ध और स्वाभाविक हिंदी', flag: '🕉️' },
];

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ value, onChange }) => {
  return (
    <div className="space-y-2">
      <label className="text-xs font-serif font-bold uppercase tracking-wider text-[#5C5549] block">
        Review Language
      </label>
      <div className="grid grid-cols-3 gap-2">
        {LANGUAGES.map((lang) => {
          const isSelected = value === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onChange(lang.id)}
              className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all duration-150 min-h-[74px] focus:outline-none font-sans ${
                isSelected
                  ? 'border-[#C29043] bg-[#EFE8DC] text-[#14243B] shadow-xs ring-1 ring-[#C29043]'
                  : 'border-[#E2D9C8] bg-white/70 text-[#5C5549] hover:bg-[#EFE8DC]/50'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-base">{lang.flag}</span>
                {isSelected && (
                  <span className="w-4 h-4 rounded-full bg-[#14243B] text-[#DFBE82] flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                )}
              </div>
              <div className="mt-1">
                <p className="text-xs font-bold leading-tight text-[#14243B]">{lang.label}</p>
                <p className="text-[10px] text-[#5C5549]/80 truncate mt-0.5">{lang.sub}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
