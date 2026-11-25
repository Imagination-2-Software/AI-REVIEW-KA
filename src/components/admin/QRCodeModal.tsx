import React, { useState, useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Download, Copy, Check, ExternalLink } from 'lucide-react';
import { QRCodeData } from '../../types';
import { qrService } from '../../services/qr/qrService';
import { useToast } from '../../context/ToastContext';
import { useHotel } from '../../context/HotelContext';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  qrCode?: QRCodeData | null;
  onSave?: (name: string, placement: string, code?: string) => void;
  mode?: 'create' | 'preview';
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  qrCode,
  onSave,
  mode = 'preview',
}) => {
  const { profile } = useHotel();
  const { showToast } = useToast();
  const canvasRef = useRef<HTMLDivElement>(null);

  // Form state for creating
  const [name, setName] = useState('');
  const [placement, setPlacement] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [hasCopied, setHasCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const isCreate = mode === 'create';

  const previewSlug = customSlug || (name ? name.toLowerCase().replace(/[^a-z0-9]/g, '-') : 'custom');
  const targetPath = isCreate ? `/review?source=${previewSlug}` : qrCode?.targetPath || '/review';
  const fullTargetUrl = qrService.getAbsoluteUrl(targetPath);

  const handleCopyLink = async () => {
    const success = await qrService.copyToClipboard(fullTargetUrl);
    if (success) {
      setHasCopied(true);
      showToast('QR destination URL copied to clipboard!', 'success');
      setTimeout(() => setHasCopied(false), 2000);
    } else {
      showToast('Failed to copy link', 'error');
    }
  };

  const handleDownload = async () => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current.querySelector('canvas');
    if (!canvas) {
      showToast('QR canvas not ready', 'error');
      return;
    }

    setIsDownloading(true);
    try {
      await qrService.downloadBrandedQRPNG(canvas, qrCode?.name || name || 'Hotel-QR', profile.name);
      showToast('High-resolution branded QR downloaded!', 'success');
    } catch {
      showToast('Download failed', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Please provide a name for the QR code', 'error');
      return;
    }
    if (!placement.trim()) {
      showToast('Please provide a placement location', 'error');
      return;
    }

    if (onSave) {
      onSave(name.trim(), placement.trim(), customSlug.trim() || undefined);
      showToast(`Created QR: ${name.trim()}`, 'success');
      setName('');
      setPlacement('');
      setCustomSlug('');
      onClose();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isCreate ? 'Create New QR Code' : `QR Code: ${qrCode?.name}`}
      subtitle={isCreate ? 'Generate a unique trackable QR placement' : `Placement: ${qrCode?.placement}`}
      maxWidth="md"
    >
      <div className="space-y-5">
        {/* Visual QR Code Display Frame */}
        <div className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-[#E5EAF1] rounded-2xl">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 text-center" ref={canvasRef}>
            <div className="mb-2">
              <span className="text-[11px] font-extrabold tracking-wider text-[#142D4E] uppercase block">
                {profile.name}
              </span>
              <span className="text-[9px] text-[#64748B]">
                {isCreate ? (name || 'New Placement') : qrCode?.name}
              </span>
            </div>

            <div className="p-2 bg-white inline-block rounded-xl border border-slate-100">
              <QRCodeCanvas
                value={fullTargetUrl}
                size={180}
                level="H"
                includeMargin={false}
                imageSettings={{
                  src: '/logo.png',
                  x: undefined,
                  y: undefined,
                  height: 34,
                  width: 34,
                  excavate: true,
                }}
              />
            </div>

            <div className="mt-2 text-[10px] font-bold text-[#2563EB] tracking-wide">
              SCAN TO SHARE YOUR EXPERIENCE
            </div>
          </div>

          <div className="mt-3 text-center">
            <p className="text-[11px] font-mono text-[#64748B] break-all max-w-xs">{fullTargetUrl}</p>
          </div>
        </div>

        {/* Create Mode: Form fields */}
        {isCreate ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                QR Code Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Deluxe Room 301, Banquet Hall, Table 7"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Placement Location *
              </label>
              <input
                type="text"
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                placeholder="e.g. Table Tent, Keycard Sleeve, Elevator Lobby"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Custom URL Source Slug (Optional)
              </label>
              <div className="flex items-center">
                <span className="px-3 py-2.5 bg-slate-100 border border-r-0 border-[#E5EAF1] rounded-l-xl text-xs text-slate-500 font-mono">
                  /review?source=
                </span>
                <input
                  type="text"
                  value={customSlug}
                  onChange={(e) => setCustomSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  placeholder="room-301"
                  className="w-full px-3 py-2.5 rounded-r-xl border border-[#E5EAF1] text-xs font-mono focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" className="flex-1">
                Save & Generate QR
              </Button>
            </div>
          </form>
        ) : (
          /* Preview Mode: Actions */
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                leftIcon={hasCopied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                className="w-full text-xs"
              >
                {hasCopied ? 'Copied Link!' : 'Copy URL'}
              </Button>

              <a
                href={fullTargetUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border border-[#E5EAF1] bg-white hover:bg-slate-50 text-[#172033] transition"
              >
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                <span>Test Link</span>
              </a>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={handleDownload}
              isLoading={isDownloading}
              leftIcon={<Download className="w-4 h-4" />}
              className="w-full font-bold shadow-sm"
            >
              Download Branded PNG (Print-Ready)
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};
