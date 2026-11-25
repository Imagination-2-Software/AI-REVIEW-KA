import React, { useState } from 'react';
import {
  Menu,
  Bell,
  LogOut,
  ExternalLink,
  ChevronDown,
  User,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useFeedback } from '../../context/FeedbackContext';

interface AdminNavbarProps {
  onOpenMobileMenu: () => void;
  title: string;
}

export const AdminNavbar: React.FC<AdminNavbarProps> = ({ onOpenMobileMenu, title }) => {
  const { user, logout } = useAuth();
  const { submissions } = useFeedback();
  const navigate = useNavigate();

  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const recentReviews = submissions.slice(0, 3);

  return (
    <header className="h-16 bg-white border-b border-[#E5EAF1] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left section: Hamburger (Mobile) + Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base sm:text-lg font-bold text-[#172033] tracking-tight">{title}</h1>
        </div>
      </div>

      {/* Right section: Test Guest Flow + Notification + Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Test Guest Flow Button */}
        <Link
          to="/review"
          target="_blank"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold border border-blue-200 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Guest Experience View</span>
          <ExternalLink className="w-3 h-3 text-blue-500" />
        </Link>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setIsNotificationsOpen(!isNotificationsOpen);
              setIsProfileOpen(false);
            }}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl relative transition"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB]" />
          </button>

          {isNotificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E5EAF1] p-3 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center justify-between pb-2 border-b border-[#E5EAF1] px-2">
                <span className="text-xs font-bold text-[#172033]">Recent Guest Activity</span>
                <span className="text-[10px] text-blue-600 font-semibold">{submissions.length} Total</span>
              </div>
              <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                {recentReviews.map((sub) => (
                  <div key={sub.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{sub.id}</span>
                      <span className="text-amber-500 flex items-center">
                        ★ {sub.rating}.0
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-1">
                      {sub.generatedReview || sub.customComment || 'Feedback recorded'}
                    </p>
                    <span className="text-[9px] text-slate-400 mt-0.5 block">
                      {new Date(sub.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {sub.qrSource}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setIsProfileOpen(!isProfileOpen);
              setIsNotificationsOpen(false);
            }}
            className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition"
          >
            <div className="w-8 h-8 rounded-lg bg-[#142D4E] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              GM
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold text-[#172033] leading-tight">
                {user?.name || 'Hotel Admin'}
              </p>
              <p className="text-[10px] text-[#64748B]">Manager</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {isProfileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#E5EAF1] p-2 z-50 animate-in fade-in slide-in-from-top-2">
              <div className="px-3 py-2 border-b border-[#E5EAF1]">
                <p className="text-xs font-bold text-[#172033]">{user?.name || 'General Manager'}</p>
                <p className="text-[11px] text-[#64748B] truncate">{user?.email || 'admin@kashianupam.com'}</p>
              </div>

              <div className="py-1">
                <Link
                  to="/admin/hotel-profile"
                  onClick={() => setIsProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-xl transition"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Hotel Profile</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
