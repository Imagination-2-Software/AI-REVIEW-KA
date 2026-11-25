import React from 'react';
import {
  LayoutDashboard,
  QrCode,
  MessageSquareQuote,
  BarChart3,
  Hotel,
  Settings,
  Sparkles,
  ExternalLink,
  X,
} from 'lucide-react';
import { NavLink as RouterNavLink, Link as RouterLink } from 'react-router-dom';
import { useHotel } from '../../context/HotelContext';

interface AdminSidebarProps {
  onCloseMobile?: () => void;
}

const NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/qr-codes', label: 'QR Codes', icon: QrCode },
  { to: '/admin/feedback', label: 'Guest Feedback', icon: MessageSquareQuote },
  { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/admin/hotel-profile', label: 'Hotel Profile', icon: Hotel },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ onCloseMobile }) => {
  const { profile } = useHotel();

  return (
    <aside className="w-64 h-full bg-[#142D4E] text-white flex flex-col justify-between shrink-0 select-none shadow-xl">
      {/* Brand Header */}
      <div>
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <RouterLink to="/admin/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1 shadow-md shrink-0 overflow-hidden">
              <img
                src={profile.logoUrl || '/Kashi Anupam Hotel Luxury Logo.png'}
                alt={profile.name}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <h2 className="font-extrabold text-sm tracking-tight text-white leading-tight">
                {profile.name}
              </h2>
              <span className="text-[10px] text-blue-300 font-medium tracking-wide uppercase">
                AI Review Portal
              </span>
            </div>
          </RouterLink>

          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items */}
        <div className="p-4 space-y-1">
          <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white/50">
            Management
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <RouterNavLink
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-md'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </RouterNavLink>
            );
          })}
        </div>
      </div>

      {/* Footer Callouts */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <RouterLink
          to="/review"
          target="_blank"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-blue-200 transition"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Test Guest Flow</span>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-white/50" />
        </RouterLink>

        <div className="px-3 py-2 text-[10px] text-white/40 leading-relaxed">
          Kashi Anupam Hotel • Phase 1
          <br />
          Production Frontend Build
        </div>
      </div>
    </aside>
  );
};
