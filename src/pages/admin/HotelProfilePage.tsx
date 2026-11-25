import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Hotel, Save, ExternalLink, Globe, Phone, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import { useHotel } from '../../context/HotelContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { HotelProfile } from '../../types';

const hotelProfileSchema = z.object({
  name: z.string().min(2, 'Hotel name is required'),
  tagline: z.string().min(2, 'Tagline is required'),
  address: z.string().min(3, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().min(4, 'Pincode is required'),
  phone: z.string().min(8, 'Phone number is required'),
  email: z.string().email('Valid email is required'),
  websiteUrl: z.string().url('Must be a valid URL'),
  googleReviewUrl: z.string().url('Must be a valid URL (e.g. https://search.google.com/local/writereview?placeid=...)'),
  defaultLanguage: z.enum(['en', 'hi', 'hinglish']),
  welcomeTitle: z.string().min(3, 'Welcome title is required'),
  welcomeSubtitle: z.string().min(3, 'Welcome message is required'),
  thankYouTitle: z.string().min(3, 'Thank you title is required'),
  thankYouMessage: z.string().min(3, 'Thank you message is required'),
});

type FormData = z.infer<typeof hotelProfileSchema>;

export const HotelProfilePage: React.FC = () => {
  const { profile, updateProfile } = useHotel();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(hotelProfileSchema),
    defaultValues: {
      name: profile.name,
      tagline: profile.tagline,
      address: profile.address,
      city: profile.city,
      state: profile.state,
      pincode: profile.pincode,
      phone: profile.phone,
      email: profile.email,
      websiteUrl: profile.websiteUrl,
      googleReviewUrl: profile.googleReviewUrl,
      defaultLanguage: profile.defaultLanguage,
      welcomeTitle: profile.welcomeTitle,
      welcomeSubtitle: profile.welcomeSubtitle,
      thankYouTitle: profile.thankYouTitle,
      thankYouMessage: profile.thankYouMessage,
    },
  });

  const onSubmit = (data: FormData) => {
    updateProfile({
      ...profile,
      ...data,
    });
    showToast('Hotel profile saved successfully!', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-extrabold text-[#172033] tracking-tight">
          Hotel Profile & Google Integration
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Configure hotel identity, contact information, Google Maps review destination, and localized messaging.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Core Identity Card */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF1]">
            <Hotel className="w-5 h-5 text-[#2563EB]" />
            <h3 className="text-sm font-bold text-[#172033]">Basic Property Information</h3>
          </div>

          {/* Logo Preview Banner */}
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F7F9FC] border border-[#E5EAF1]">
            <div className="w-16 h-16 rounded-2xl bg-white p-2 border border-[#E5EAF1] shadow-xs shrink-0 flex items-center justify-center overflow-hidden">
              <img
                src={profile.logoUrl || '/Kashi Anupam Hotel Luxury Logo.png'}
                alt={profile.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="text-xs font-bold text-[#142D4E] block">
                Official Property Logo
              </span>
              <span className="text-[11px] text-[#64748B]">
                Active branding across guest review screens, QR code printables, and dashboard headers.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Hotel Name *
              </label>
              <input
                type="text"
                {...register('name')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              {errors.name && <p className="text-[11px] text-rose-500 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Hospitality Tagline
              </label>
              <input
                type="text"
                {...register('tagline')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              {errors.tagline && <p className="text-[11px] text-rose-500 mt-1">{errors.tagline.message}</p>}
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Street Address *
              </label>
              <input
                type="text"
                {...register('address')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              {errors.address && <p className="text-[11px] text-rose-500 mt-1">{errors.address.message}</p>}
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                City *
              </label>
              <input
                type="text"
                {...register('city')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-bold text-[#172033] block mb-1">
                  State
                </label>
                <input
                  type="text"
                  {...register('state')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#172033] block mb-1">
                  Pincode
                </label>
                <input
                  type="text"
                  {...register('pincode')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                {...register('phone')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Official Email
              </label>
              <input
                type="email"
                {...register('email')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>
          </div>
        </div>

        {/* Google Review & Web URLs */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF1]">
            <ExternalLink className="w-5 h-5 text-emerald-600" />
            <h3 className="text-sm font-bold text-[#172033]">Online Presence & Google Reviews</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Google Review Submission URL *
              </label>
              <p className="text-[11px] text-[#64748B] mb-1.5">
                Obtain this from Google Business Profile Manager: "Ask for reviews" → copy direct short link.
              </p>
              <input
                type="url"
                {...register('googleReviewUrl')}
                placeholder="https://search.google.com/local/writereview?placeid=..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs font-mono focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              {errors.googleReviewUrl && (
                <p className="text-[11px] text-rose-500 mt-1">{errors.googleReviewUrl.message}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Hotel Website URL
              </label>
              <input
                type="url"
                {...register('websiteUrl')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs font-mono focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              {errors.websiteUrl && (
                <p className="text-[11px] text-rose-500 mt-1">{errors.websiteUrl.message}</p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Preferred Default Guest Language
              </label>
              <select
                {...register('defaultLanguage')}
                className="w-full sm:w-60 px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs bg-white focus:ring-2 focus:ring-[#2563EB]/20"
              >
                <option value="en">English (Default)</option>
                <option value="hinglish">Hinglish</option>
                <option value="hi">Hindi (हिंदी)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Guest Experience Messages */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5EAF1]">
            <Globe className="w-5 h-5 text-purple-600" />
            <h3 className="text-sm font-bold text-[#172033]">Guest Experience Customized Messaging</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Welcome Title (Screen 1)
              </label>
              <input
                type="text"
                {...register('welcomeTitle')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Welcome Subtitle
              </label>
              <input
                type="text"
                {...register('welcomeSubtitle')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Thank You Title (Completion Page)
              </label>
              <input
                type="text"
                {...register('thankYouTitle')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172033] block mb-1">
                Thank You Message
              </label>
              <input
                type="text"
                {...register('thankYouMessage')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] text-xs focus:ring-2 focus:ring-[#2563EB]/20"
              />
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            variant="secondary"
            size="lg"
            isLoading={isSubmitting}
            leftIcon={<Save className="w-4 h-4" />}
            className="font-bold shadow-md px-8"
          >
            Save Hotel Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
};
