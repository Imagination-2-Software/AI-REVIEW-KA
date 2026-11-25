import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Download,
  Share2,
  Printer,
  Copy,
  Check,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  MapPin,
  Heart,
  MessageCircle,
  Mail,
  CheckCircle2,
} from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { useToast } from '../../context/ToastContext';
import { qrService } from '../../services/qr/qrService';
import { Button } from '../../components/common/Button';

export const QRDownloadPage: React.FC = () => {
  const { profile } = useHotel();
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);

  const [hasCopiedUrl, setHasCopiedUrl] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);

  // Full Site URL as requested by user
  const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://kashianupamhotel.com';
  const reviewUrl = `${siteUrl}/review`;

  // 1. Download QR as PNG
  const handleDownload = async () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector('canvas');
    if (!canvas) {
      showToast('QR code canvas is preparing...', 'info');
      return;
    }

    setIsDownloading(true);
    try {
      await qrService.downloadBrandedQRPNG(canvas, 'Official Guest Portal', profile.name);
      showToast('Print-ready luxury QR downloaded successfully!', 'success');
    } catch {
      showToast('Failed to download image', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  // 2. Share QR
  const handleShare = async () => {
    const shareData = {
      title: `${profile.name} — AI Guest Review & Experience Portal`,
      text: `Scan or visit the official guest portal for ${profile.name}, Varanasi:`,
      url: siteUrl,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        showToast('Shared successfully!', 'success');
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setShowShareModal(true);
        }
      }
    } else {
      setShowShareModal(true);
    }
  };

  // 3. Print QR
  const handlePrint = () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector('canvas');
    if (!canvas) {
      showToast('QR code canvas is preparing...', 'info');
      return;
    }

    qrService.printBrandedQR(canvas, profile.name, `${profile.address}, ${profile.city}`);
  };

  // 4. Copy Site URL
  const handleCopyUrl = async () => {
    const success = await qrService.copyToClipboard(siteUrl);
    if (success) {
      setHasCopiedUrl(true);
      showToast('Site URL copied to clipboard!', 'success');
      setTimeout(() => setHasCopiedUrl(false), 2500);
    } else {
      showToast('Failed to copy URL', 'error');
    }
  };

  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `Namaste! Visit the official portal of ${profile.name}, Varanasi: ${siteUrl}`
  )}`;

  const emailShareUrl = `mailto:?subject=${encodeURIComponent(
    `Official Guest Portal - ${profile.name}`
  )}&body=${encodeURIComponent(
    `Namaste!\n\nHere is the official link to ${profile.name} in Varanasi:\n${siteUrl}\n\nExperience traditional hospitality & share your genuine reviews.`
  )}`;

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#14243B] flex flex-col justify-between selection:bg-[#C29043] selection:text-white">
      {/* Top Luxury Header */}
      <header className="bg-[#FAF6EF]/90 backdrop-blur-md border-b border-[#E2D9C8] sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5C5549] hover:text-[#14243B] transition px-3 py-1.5 rounded-xl hover:bg-[#EFE8DC]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FAF6EF] p-1 border border-[#E2D9C8] shadow-xs flex items-center justify-center overflow-hidden">
              <img
                src="/Kashi Anupam Hotel Luxury Logo.png"
                alt={profile.name}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="font-serif text-lg font-bold text-[#14243B] tracking-wide hidden sm:inline">
              {profile.name}
            </span>
          </div>

          <Link
            to="/review"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-[#14243B] bg-[#EFE8DC] hover:bg-[#E7DFD0] border border-[#E2D9C8] transition shadow-xs"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C29043]" />
            <span>Try Review Flow</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-16 flex flex-col items-center text-center">
        {/* Subtle Decorative Tagline */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EFE8DC] border border-[#C29043]/30 text-[#A67C37] text-[11px] font-bold tracking-[0.2em] uppercase mb-5 animate-subtle-pulse">
          <Sparkles className="w-3.5 h-3.5 text-[#C29043]" />
          <span>Official QR Portal • Kashi Anupam Hotel</span>
        </div>

        {/* Elegant Serif Titles with Opacity Hierarchy */}
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#14243B] tracking-tight max-w-xl leading-[1.15]">
          Scan, Share & Celebrate Hospitality
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5C5549]/90 max-w-lg leading-relaxed font-sans">
          Download, print, or share our hotel’s official QR code for instant access to the guest review assistant and property portal.
        </p>

        {/* The Masterpiece QR Card */}
        <div className="mt-8 sm:mt-10 w-full max-w-md bg-gradient-to-b from-[#FBF8F2] to-[#FAF6EF] rounded-3xl p-6 sm:p-8 border-2 border-[#C29043]/40 shadow-luxury relative overflow-hidden">
          {/* Subtle Corner Gold Accents */}
          <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#C29043]/50 rounded-tl-sm pointer-events-none" />
          <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#C29043]/50 rounded-tr-sm pointer-events-none" />
          <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#C29043]/50 rounded-bl-sm pointer-events-none" />
          <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#C29043]/50 rounded-br-sm pointer-events-none" />

          {/* Standee Header */}
          <div className="text-center mb-5">
            <div className="w-16 h-16 rounded-2xl bg-white p-2 border border-[#E2D9C8] mx-auto mb-3 flex items-center justify-center shadow-xs">
              <img
                src="/Kashi Anupam Hotel Luxury Logo.png"
                alt={profile.name}
                className="w-full h-full object-contain"
              />
            </div>
            <h2 className="font-serif text-2xl font-bold text-[#14243B] tracking-wide">
              {profile.name}
            </h2>
            <p className="text-[11px] text-[#5C5549] mt-0.5 tracking-wider uppercase flex items-center justify-center gap-1">
              <MapPin className="w-3 h-3 text-[#C29043]" />
              <span>Ashapur Road, Tilmapur, Varanasi</span>
            </p>
          </div>

          {/* QR Canvas Box */}
          <div
            ref={canvasRef}
            className="p-4 bg-white inline-block rounded-2xl border border-[#E2D9C8] shadow-sm my-1 mx-auto"
          >
            <QRCodeCanvas
              value={reviewUrl}
              size={210}
              level="H"
              includeMargin={false}
              imageSettings={{
                src: '/logo.png',
                x: undefined,
                y: undefined,
                height: 42,
                width: 42,
                excavate: true,
              }}
            />
          </div>

          {/* Card Callout */}
          <div className="mt-5 pt-3 border-t border-[#E2D9C8]/80 space-y-1">
            <p className="font-serif text-base font-bold text-[#14243B] tracking-wide uppercase">
              Scan to Experience & Review
            </p>
            <p className="text-[11px] text-[#5C5549]/80 font-sans leading-relaxed">
              Rooms • Traditional Dining • Courteous Staff • Cleanliness
            </p>
          </div>
        </div>

        {/* 4 Interactive Action Buttons */}
        <div className="mt-8 w-full max-w-md grid grid-cols-2 gap-3">
          {/* 1. Download PNG */}
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={handleDownload}
            isLoading={isDownloading}
            leftIcon={<Download className="w-4 h-4 text-[#DFBE82]" />}
            className="w-full bg-[#14243B] hover:bg-[#0F1D2F] font-bold text-xs shadow-md border border-[#C29043]/30"
          >
            Download QR (PNG)
          </Button>

          {/* 2. Share QR */}
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleShare}
            leftIcon={<Share2 className="w-4 h-4 text-[#C29043]" />}
            className="w-full bg-[#FAF6EF] hover:bg-[#EFE8DC] font-bold text-xs border-[#E2D9C8] text-[#14243B]"
          >
            Share QR
          </Button>

          {/* 3. Print QR */}
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4 text-[#C29043]" />}
            className="w-full bg-[#FAF6EF] hover:bg-[#EFE8DC] font-bold text-xs border-[#E2D9C8] text-[#14243B]"
          >
            Print Standee
          </Button>

          {/* 4. Copy Whole Site URL */}
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleCopyUrl}
            leftIcon={hasCopiedUrl ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#C29043]" />}
            className={`w-full bg-[#FAF6EF] hover:bg-[#EFE8DC] font-bold text-xs border-[#E2D9C8] text-[#14243B] ${
              hasCopiedUrl ? 'border-emerald-400 bg-emerald-50 text-emerald-800' : ''
            }`}
          >
            {hasCopiedUrl ? 'Copied URL!' : 'Copy Site URL'}
          </Button>
        </div>

        {/* Spiritual Blessing Callout */}
        <div className="mt-12 text-center max-w-md">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#A67C37] font-serif italic mb-1">
            <Heart className="w-3.5 h-3.5 fill-[#C29043] text-[#C29043]" />
            <span>Har Har Mahadev</span>
          </div>
          <p className="text-xs text-[#5C5549]/70 leading-relaxed font-sans">
            "May your sacred journey through the ancient ghats and temples of Kashi be filled with timeless peace, wellness, and grace."
          </p>
        </div>
      </main>

      {/* Share Modal Dialog */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-[#FAF6EF] w-full max-w-sm rounded-3xl p-6 border-2 border-[#C29043]/40 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-[#EFE8DC] text-[#C29043] flex items-center justify-center mx-auto mb-2">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-xl font-bold text-[#14243B]">Share Hotel Portal</h3>
              <p className="text-xs text-[#5C5549] mt-1">
                Choose your preferred channel to share {profile.name}
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#EFE8DC] hover:bg-[#E7DFD0] text-[#14243B] text-xs font-semibold transition border border-[#E2D9C8]"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Share via WhatsApp</span>
              </a>

              <a
                href={emailShareUrl}
                className="flex items-center gap-3 p-3 rounded-2xl bg-[#EFE8DC] hover:bg-[#E7DFD0] text-[#14243B] text-xs font-semibold transition border border-[#E2D9C8]"
              >
                <Mail className="w-4 h-4 text-blue-600" />
                <span>Share via Email</span>
              </a>

              <button
                type="button"
                onClick={handleCopyUrl}
                className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#EFE8DC] hover:bg-[#E7DFD0] text-[#14243B] text-xs font-semibold transition border border-[#E2D9C8]"
              >
                {hasCopiedUrl ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4 text-[#C29043]" />}
                <span>{hasCopiedUrl ? 'Site URL Copied!' : 'Copy Website URL'}</span>
              </button>
            </div>

            <Button
              variant="outline"
              size="md"
              onClick={() => setShowShareModal(false)}
              className="w-full mt-2 font-bold text-xs"
            >
              Close
            </Button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-[#FAF6EF] border-t border-[#E2D9C8] py-6 text-center text-xs text-[#5C5549]/80">
        <p className="font-serif font-bold text-sm text-[#14243B]">
          {profile.name}
        </p>
        <p className="text-[11px] text-[#5C5549]/70 mt-1">
          {profile.address}, {profile.city}, {profile.state} • {profile.phone}
        </p>
      </footer>
    </div>
  );
};
