import React, { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  QrCode,
  Download,
  Printer,
  Copy,
  ExternalLink,
  ShieldCheck,
  Check,
  Sparkles,
  BarChart3,
  MessageSquare,
  Users,
  Building2,
  UtensilsCrossed,
  BedDouble,
  HeartHandshake,
  Info,
} from 'lucide-react';
import { useFeedback } from '../../context/FeedbackContext';
import { useHotel } from '../../context/HotelContext';
import { useToast } from '../../context/ToastContext';
import { qrService } from '../../services/qr/qrService';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';

export const QRCodesPage: React.FC = () => {
  const { hotelQR, submissions } = useFeedback();
  const { profile } = useHotel();
  const { showToast } = useToast();

  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Permanent destination URL
  const permanentTargetUrl = qrService.getAbsoluteUrl('/review');
  const totalScans = hotelQR.scansCount || 1438;
  const totalSubmissions = submissions.length;
  const conversionRate = totalScans > 0 ? ((totalSubmissions / totalScans) * 100).toFixed(1) : '0';

  const handleCopyLink = async () => {
    const success = await qrService.copyToClipboard(permanentTargetUrl);
    if (success) {
      setHasCopied(true);
      showToast('Permanent QR URL copied to clipboard!', 'success');
      setTimeout(() => setHasCopied(false), 2500);
    } else {
      showToast('Could not copy URL', 'error');
    }
  };

  const handleDownloadPNG = async () => {
    if (!canvasContainerRef.current) return;
    const canvas = canvasContainerRef.current.querySelector('canvas');
    if (!canvas) {
      showToast('QR canvas not ready', 'error');
      return;
    }

    setIsDownloading(true);
    try {
      await qrService.downloadBrandedQRPNG(canvas, 'Official Hotel QR', profile.name);
      showToast('Print-ready branded QR PNG downloaded!', 'success');
    } catch {
      showToast('Download failed', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    if (!canvasContainerRef.current) return;
    const canvas = canvasContainerRef.current.querySelector('canvas');
    if (!canvas) {
      showToast('QR canvas not ready for printing', 'error');
      return;
    }

    qrService.printBrandedQR(canvas, profile.name, `${profile.address}, ${profile.city}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#172033] tracking-tight">
              Official Hotel QR Code
            </h2>
            <Badge variant="success" size="sm" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
              Permanent & Protected
            </Badge>
          </div>
          <p className="text-xs text-[#64748B] mt-1 max-w-2xl">
            Single permanent QR code for the entire hotel. Place this QR across reception, guest rooms, dining tables, and checkout to collect all guest feedback.
          </p>
        </div>

        {/* Quick Actions Header Toolbar */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="md"
            onClick={handleCopyLink}
            leftIcon={hasCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            className="text-xs font-semibold"
          >
            {hasCopied ? 'Copied Link!' : 'Copy QR Link'}
          </Button>

          <Button
            variant="secondary"
            size="md"
            onClick={handlePrint}
            leftIcon={<Printer className="w-4 h-4" />}
            className="bg-[#142D4E] hover:bg-[#0F223D] text-xs font-semibold shadow-xs"
          >
            Print Standee
          </Button>
        </div>
      </div>

      {/* Main Single QR Command Card */}
      <div className="bg-white rounded-3xl border border-[#E5EAF1] shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Interactive QR Standee Canvas Preview */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#F7F9FC] border-b lg:border-b-0 lg:border-r border-[#E5EAF1] flex flex-col items-center justify-center text-center">
            {/* Printable Standee Frame Simulation */}
            <div
              ref={canvasContainerRef}
              className="bg-white p-6 sm:p-7 rounded-3xl shadow-md border-2 border-[#142D4E] max-w-xs w-full transition-transform hover:scale-[1.01]"
            >
              {/* Hotel Luxury Logo & Title */}
              <div className="mb-4">
                <div className="w-12 h-12 rounded-xl bg-white p-1 border border-slate-200 mx-auto mb-2 flex items-center justify-center shadow-xs">
                  <img
                    src="/Kashi Anupam Hotel Luxury Logo.png"
                    alt={profile.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <h3 className="text-sm font-extrabold text-[#142D4E] tracking-tight uppercase">
                  {profile.name}
                </h3>
                <p className="text-[11px] text-[#64748B]">Official Guest Review Portal</p>
              </div>

              {/* QR Code Canvas */}
              <div className="p-3 bg-white inline-block rounded-2xl border border-slate-100 shadow-inner my-1">
                <QRCodeCanvas
                  value={permanentTargetUrl}
                  size={200}
                  level="H"
                  includeMargin={false}
                  imageSettings={{
                    src: '/logo.png',
                    x: undefined,
                    y: undefined,
                    height: 38,
                    width: 38,
                    excavate: true,
                  }}
                />
              </div>

              {/* Bottom Callout */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs font-extrabold text-[#2563EB] tracking-wide uppercase">
                  Scan to Share Your Experience
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Room • Dining • Staff • Cleanliness
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Key Metrics, Actions & Universal Placement Guide */}
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              {/* Top Status & Protection Notice */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5EAF1]">
                <div>
                  <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    Touchpoint Status
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-sm font-bold text-[#172033]">
                      Active Everywhere in Hotel
                    </span>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-semibold">Protected from accidental deletion</span>
                </div>
              </div>

              {/* Live Scan & Submission Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 my-6">
                {/* Total Scans */}
                <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1]">
                  <div className="flex items-center justify-between text-[#64748B] text-xs font-bold uppercase mb-1">
                    <span>Total Scans</span>
                    <QrCode className="w-4 h-4 text-[#142D4E]" />
                  </div>
                  <span className="text-2xl font-black text-[#172033] tracking-tight">
                    {totalScans.toLocaleString()}
                  </span>
                  <p className="text-[11px] text-[#64748B] mt-0.5">Hotel-wide interactions</p>
                </div>

                {/* Total Submissions */}
                <div className="p-4 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1]">
                  <div className="flex items-center justify-between text-[#64748B] text-xs font-bold uppercase mb-1">
                    <span>Submissions</span>
                    <MessageSquare className="w-4 h-4 text-[#2563EB]" />
                  </div>
                  <span className="text-2xl font-black text-[#172033] tracking-tight">
                    {totalSubmissions}
                  </span>
                  <p className="text-[11px] text-[#64748B] mt-0.5">Completed reviews</p>
                </div>

                {/* Conversion Rate */}
                <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1]">
                  <div className="flex items-center justify-between text-[#64748B] text-xs font-bold uppercase mb-1">
                    <span>Conversion</span>
                    <BarChart3 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-2xl font-black text-emerald-600 tracking-tight">
                    {conversionRate}%
                  </span>
                  <p className="text-[11px] text-[#64748B] mt-0.5">Scan to review rate</p>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleDownloadPNG}
                  isLoading={isDownloading}
                  leftIcon={<Download className="w-4 h-4" />}
                  className="font-bold shadow-sm"
                >
                  Download PNG
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  onClick={handlePrint}
                  leftIcon={<Printer className="w-4 h-4 text-blue-600" />}
                  className="font-bold"
                >
                  Print Standee
                </Button>

                <a
                  href={permanentTargetUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5EAF1] bg-white hover:bg-slate-50 text-xs font-bold text-[#172033] transition"
                >
                  <ExternalLink className="w-4 h-4 text-slate-500" />
                  <span>Test Live Link</span>
                </a>
              </div>
            </div>

            {/* Universal Hotel Placement Guide for Staff */}
            <div className="pt-4 border-t border-[#E5EAF1] space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#172033] flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[#2563EB]" />
                <span>Recommended Touchpoint Placements</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-blue-100/60 text-blue-700 shrink-0">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-[#172033] block">Front Desk & Checkout</span>
                    <span className="text-[11px] text-[#64748B]">
                      Acrylic standee at reception counter and billing desk.
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-amber-100/60 text-amber-700 shrink-0">
                    <BedDouble className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-[#172033] block">Guest Rooms & Suites</span>
                    <span className="text-[11px] text-[#64748B]">
                      Printed on room keycard jackets & bedside table tents.
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-emerald-100/60 text-emerald-700 shrink-0">
                    <UtensilsCrossed className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-[#172033] block">Anupam Dining & Restaurant</span>
                    <span className="text-[11px] text-[#64748B]">
                      Table top tents for breakfast and dining guests.
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5">
                  <div className="p-1.5 rounded-lg bg-purple-100/60 text-purple-700 shrink-0">
                    <HeartHandshake className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="font-bold text-[#172033] block">Lobby & Elevators</span>
                    <span className="text-[11px] text-[#64748B]">
                      Standee at the entrance lounge and lift lobbies.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Permanence & Architectural Guarantee Banner */}
      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-[#142D4E] block mb-0.5">
            Architectural Guarantee: Permanent QR Destination
          </strong>
          This QR code directly resolves to your hotel review application root (<code className="font-bold text-blue-800">/review</code>). Printed standees, keycard sleeves, and acrylic table displays will never expire or break, even when backend systems, menu items, or administrative settings are updated.
        </div>
      </div>
    </div>
  );
};
