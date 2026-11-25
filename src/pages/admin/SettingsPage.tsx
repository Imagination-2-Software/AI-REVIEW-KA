import React, { useState } from 'react';
import {
  Settings,
  Sparkles,
  Sliders,
  QrCode,
  Shield,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { useFeedback } from '../../context/FeedbackContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { AppSettings } from '../../types';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, resetDefaults: resetHotelDefaults } = useHotel();
  const { resetAllData } = useFeedback();
  const { showToast } = useToast();

  const [formSettings, setFormSettings] = useState<AppSettings>({ ...settings });
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formSettings);
    showToast('Application settings updated successfully!', 'success');
  };

  const handleResetDataConfirm = () => {
    resetAllData();
    resetHotelDefaults();
    setFormSettings(settings);
    setIsResetModalOpen(false);
    showToast('Reset all demo data and settings to defaults', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-[#172033] tracking-tight">
          System & AI Engine Settings
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Tune AI review generation tone, word limit targets, QR code styling, and manage demo data.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* AI Tone & Output Generation Config */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF1]">
            <Sparkles className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h3 className="text-sm font-bold text-[#172033]">AI Review Synthesis Parameters</h3>
              <p className="text-[11px] text-[#64748B]">
                Governs how the AI engine formulates the Google review text
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Review Tone */}
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Preferred Review Tone
              </label>
              <select
                value={formSettings.reviewTone}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    reviewTone: e.target.value as AppSettings['reviewTone'],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs bg-white focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="warm">Warm & Gracious (Recommended for Hospitality)</option>
                <option value="formal">Polite & Formal</option>
                <option value="enthusiastic">Enthusiastic & Detailed</option>
                <option value="casual">Casual & Conversational</option>
              </select>
              <p className="text-[11px] text-[#64748B] mt-1">
                Controls the phrasing style without altering the guest's authentic sentiments.
              </p>
            </div>

            {/* Target Word Length */}
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Review Length / Detail Level
              </label>
              <select
                value={formSettings.reviewLength}
                onChange={(e) =>
                  setFormSettings({
                    ...formSettings,
                    reviewLength: e.target.value as AppSettings['reviewLength'],
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs bg-white focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="concise">Concise (~40-50 words)</option>
                <option value="balanced">Balanced (~60-80 words, Standard)</option>
                <option value="detailed">Comprehensive (~90-110 words)</option>
              </select>
              <p className="text-[11px] text-[#64748B] mt-1">
                Optimal length for Google Local Guide algorithms.
              </p>
            </div>

            {/* Language Switch Allowed */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1]">
              <div>
                <span className="text-xs font-bold text-[#172033] block">
                  Allow Guest Language Switching
                </span>
                <span className="text-[11px] text-[#64748B]">
                  Enable English, Hindi, and Hinglish toggles on guest screen
                </span>
              </div>
              <input
                type="checkbox"
                checked={formSettings.allowLanguageSwitch}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, allowLanguageSwitch: e.target.checked })
                }
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
            </div>

            {/* Allow Regeneration */}
            <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1]">
              <div>
                <span className="text-xs font-bold text-[#172033] block">
                  Enable Review Variations
                </span>
                <span className="text-[11px] text-[#64748B]">
                  Allow guests to click "Regenerate" for another variation
                </span>
              </div>
              <input
                type="checkbox"
                checked={formSettings.enableAiRegeneration}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, enableAiRegeneration: e.target.checked })
                }
                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* QR Code Presentation Defaults */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF1]">
            <QrCode className="w-5 h-5 text-[#142D4E]" />
            <div>
              <h3 className="text-sm font-bold text-[#172033]">QR Code Printable Styling</h3>
              <p className="text-[11px] text-[#64748B]">
                Settings used when rendering download card canvases
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Default Frame Call to Action Text
              </label>
              <input
                type="text"
                value={formSettings.qrFrameText}
                onChange={(e) =>
                  setFormSettings({ ...formSettings, qrFrameText: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                QR Foreground Accent Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formSettings.qrColor}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, qrColor: e.target.value })
                  }
                  className="w-10 h-10 rounded-xl border border-[#E5EAF1] p-0.5 cursor-pointer"
                />
                <input
                  type="text"
                  value={formSettings.qrColor}
                  onChange={(e) =>
                    setFormSettings({ ...formSettings, qrColor: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-xs font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Privacy Note Configuration */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF1]">
            <Shield className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold text-[#172033]">Guest Privacy & Transparency</h3>
          </div>

          <div>
            <label className="text-xs font-bold text-[#172033] block mb-1">
              Guest Screen Privacy Footer Text
            </label>
            <textarea
              value={formSettings.privacyText}
              onChange={(e) =>
                setFormSettings({ ...formSettings, privacyText: e.target.value })
              }
              rows={2}
              className="w-full p-3 rounded-xl border border-[#E5EAF1] text-xs leading-relaxed focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-2">
          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setIsResetModalOpen(true)}
            leftIcon={<RotateCcw className="w-4 h-4 text-rose-600" />}
            className="text-xs font-semibold text-rose-700 hover:bg-rose-50 border-rose-200"
          >
            Reset Demo Data to Initial State
          </Button>

          <Button
            type="submit"
            variant="secondary"
            size="lg"
            leftIcon={<Save className="w-4 h-4" />}
            className="font-bold shadow-md px-8"
          >
            Save Settings
          </Button>
        </div>
      </form>

      {/* Confirmation Modal for Resetting Demo Data */}
      <ConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirm={handleResetDataConfirm}
        title="Reset All Demo Data?"
        message="This will restore all default QR codes, sample feedback submissions, and hotel settings for Kashi Anupam Hotel. Any custom additions will be cleared."
        confirmLabel="Yes, Reset Everything"
        variant="danger"
      />
    </div>
  );
};
