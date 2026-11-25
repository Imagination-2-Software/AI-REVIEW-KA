import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { CheckCircle2, Heart, Home, ExternalLink, MapPin, Star } from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { Button } from '../../components/common/Button';

export const ReviewSuccessPage: React.FC = () => {
  const { profile } = useHotel();

  useEffect(() => {
    // Soft confetti burst on mount
    try {
      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignored
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#14243B] flex flex-col justify-between selection:bg-[#C29043] selection:text-white">
      {/* Mini Header */}
      <header className="bg-[#FAF6EF]/90 backdrop-blur-md border-b border-[#E2D9C8] py-3.5 px-4 flex items-center justify-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-white p-1 border border-[#E2D9C8] shrink-0 overflow-hidden shadow-xs">
          <img
            src={profile.logoUrl || '/Kashi Anupam Hotel Luxury Logo.png'}
            alt={profile.name}
            className="w-full h-full object-contain"
          />
        </div>
        <h1 className="font-serif font-bold text-[#14243B] text-base sm:text-lg tracking-wide">{profile.name}</h1>
      </header>

      {/* Main Success Card */}
      <main className="flex-1 max-w-md mx-auto w-full px-4 py-12 flex flex-col items-center justify-center text-center">
        <div className="bg-gradient-to-b from-[#FAF6EF] to-[#F5EFE6] p-6 sm:p-8 rounded-3xl border-2 border-[#C29043]/30 shadow-luxury w-full space-y-6 relative overflow-hidden">
          {/* Decorative Corner Accents */}
          <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t-2 border-l-2 border-[#C29043]/40 rounded-tl-sm pointer-events-none" />
          <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t-2 border-r-2 border-[#C29043]/40 rounded-tr-sm pointer-events-none" />
          <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b-2 border-l-2 border-[#C29043]/40 rounded-bl-sm pointer-events-none" />
          <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b-2 border-r-2 border-[#C29043]/40 rounded-br-sm pointer-events-none" />

          <div className="w-20 h-20 rounded-full bg-[#EFE8DC] border-2 border-[#C29043]/40 flex items-center justify-center mx-auto text-[#C29043] shadow-xs">
            <CheckCircle2 className="w-10 h-10 stroke-[2.2]" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#C29043] uppercase block">
              EXPERIENCE RECORDED
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#14243B] tracking-tight">
              {profile.thankYouTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5549]/85 leading-relaxed font-sans">
              {profile.thankYouMessage}
            </p>
          </div>

          {/* Varanasi Pilgrimage Blessing Card */}
          <div className="p-4 rounded-2xl bg-[#EFE8DC] border border-[#C29043]/40 text-[#14243B] text-xs text-left flex items-start gap-3">
            <Heart className="w-5 h-5 text-[#C29043] shrink-0 mt-0.5" />
            <div>
              <p className="font-serif font-bold text-[#14243B] text-sm">Har Har Mahadev!</p>
              <p className="text-[#5C5549]/90 text-[11px] mt-0.5 font-sans leading-relaxed">
                May your sacred pilgrimage in Kashi bring eternal peace, divine light, and prosperity to you and your loved ones.
              </p>
            </div>
          </div>

          {/* Action: Back to Hotel Website */}
          <div className="space-y-2.5 pt-2">
            <a
              href={profile.websiteUrl || 'https://kashianupamhotel.com'}
              target="_blank"
              rel="noreferrer"
              className="block w-full"
            >
              <Button
                variant="primary"
                size="lg"
                className="w-full bg-[#14243B] hover:bg-[#0F1D2F] font-bold shadow-md text-white border border-[#C29043]/30 tracking-wide"
                rightIcon={<ExternalLink className="w-4 h-4 ml-1 text-[#DFBE82]" />}
              >
                Back to Hotel Website
              </Button>
            </a>

            <Link to="/" className="block w-full">
              <Button variant="outline" size="md" className="w-full text-xs font-semibold border-[#E2D9C8] text-[#5C5549] hover:bg-[#EFE8DC]">
                <Home className="w-3.5 h-3.5 mr-1 text-[#C29043]" />
                <span>Return to Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-[11px] text-[#7C7467]/80 border-t border-[#E2D9C8] bg-[#FAF6EF]">
        <p className="font-serif">{profile.address}, {profile.city}, {profile.state} • {profile.phone}</p>
      </footer>
    </div>
  );
};
