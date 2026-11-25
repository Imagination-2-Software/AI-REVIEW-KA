import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, QrCode } from 'lucide-react';
import { ReviewLanguage } from '../../types';

interface GuestHeaderProps {
  hotelName: string;
  tagline?: string;
  address?: string;
  logoUrl?: string;
  currentLanguage?: ReviewLanguage;
  onLanguageChange?: (lang: ReviewLanguage) => void;
  showLanguagePicker?: boolean;
}

export const GuestHeader: React.FC<GuestHeaderProps> = ({
  hotelName,
  tagline,
  address = 'NH-29, Tilmapur, Ashapur Road, Varanasi',
  logoUrl = '/Kashi Anupam Hotel Luxury Logo.png',
}) => {
  return (
    <header className="w-full bg-[#FAF6EF]/90 backdrop-blur-md border-b border-[#E2D9C8] sticky top-0 z-40 shadow-xs">
      <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center p-1 shadow-xs border border-[#E2D9C8] shrink-0 overflow-hidden group-hover:border-[#C29043] transition">
            <img
              src={logoUrl || '/Kashi Anupam Hotel Luxury Logo.png'}
              alt={hotelName}
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="font-serif font-bold text-[#14243B] tracking-wide text-base sm:text-lg leading-tight">
              {hotelName}
            </h1>
            <div className="flex items-center gap-1 text-[11px] text-[#5C5549]/80 mt-0.5 font-sans">
              <MapPin className="w-3 h-3 text-[#C29043] shrink-0" />
              <span className="truncate max-w-[210px] sm:max-w-xs">{address}</span>
            </div>
          </div>
        </Link>

        {/* Clean Download QR button in header */}
        <Link
          to="/qr"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#14243B] bg-[#EFE8DC] hover:bg-[#E7DFD0] border border-[#C29043]/30 transition shadow-xs group"
          title="Download or Print QR Code"
        >
          <QrCode className="w-3.5 h-3.5 text-[#C29043] group-hover:scale-110 transition-transform" />
          <span className="text-[11px] font-medium sm:font-bold">Download QR</span>
        </Link>
      </div>
      {tagline && (
        <div className="bg-[#EFE8DC]/60 border-t border-[#E2D9C8] px-4 py-1.5 text-center">
          <p className="text-[11px] font-serif text-[#14243B] tracking-wider">{tagline}</p>
        </div>
      )}
    </header>
  );
};
