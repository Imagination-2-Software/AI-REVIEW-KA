import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  Star,
  Eye,
  Calendar,
  Globe,
  QrCode,
  RotateCcw,
  Check,
} from 'lucide-react';
import { useFeedback } from '../../context/FeedbackContext';
import { analyticsService } from '../../services/analytics/analyticsService';
import { FeedbackSubmission } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { FeedbackDetailModal } from '../../components/admin/FeedbackDetailModal';

export const FeedbackPage: React.FC = () => {
  const { submissions, qrCodes } = useFeedback();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [selectedItem, setSelectedItem] = useState<FeedbackSubmission | null>(null);

  // Filtered and Sorted list
  const filteredSubmissions = useMemo(() => {
    return submissions
      .filter((item) => {
        // Search text
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesId = item.id.toLowerCase().includes(q);
          const matchesComment = item.customComment?.toLowerCase().includes(q) || false;
          const matchesReview = item.generatedReview?.toLowerCase().includes(q) || false;
          const matchesSource = item.qrSource?.toLowerCase().includes(q) || false;
          if (!matchesId && !matchesComment && !matchesReview && !matchesSource) {
            return false;
          }
        }

        // Rating filter
        if (ratingFilter !== 'all' && item.rating.toString() !== ratingFilter) {
          return false;
        }

        // Language filter
        if (languageFilter !== 'all' && item.language !== languageFilter) {
          return false;
        }

        // QR Source filter
        if (sourceFilter !== 'all') {
          if (!item.qrSource.toLowerCase().includes(sourceFilter.toLowerCase())) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime();
        const timeB = new Date(b.timestamp).getTime();
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
      });
  }, [submissions, searchQuery, ratingFilter, languageFilter, sourceFilter, sortOrder]);

  const handleExportCSV = () => {
    analyticsService.exportFeedbackToCSV(filteredSubmissions);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setRatingFilter('all');
    setLanguageFilter('all');
    setSourceFilter('all');
    setSortOrder('newest');
  };

  const isFiltered =
    searchQuery !== '' ||
    ratingFilter !== 'all' ||
    languageFilter !== 'all' ||
    sourceFilter !== 'all';

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172033] tracking-tight">
            Guest Feedback & AI Reviews
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Detailed guest experience logs, category highlights, and AI-generated review texts.
          </p>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={handleExportCSV}
          leftIcon={<Download className="w-4 h-4 text-emerald-600" />}
          className="font-bold shadow-xs border-emerald-200 hover:bg-emerald-50 text-emerald-900 shrink-0"
        >
          Export CSV ({filteredSubmissions.length})
        </Button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Box */}
          <div className="relative lg:col-span-2">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, comments, or review text..."
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-[#E5EAF1] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
            />
          </div>

          {/* Rating Filter */}
          <div>
            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-xs text-[#172033] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="all">All Star Ratings</option>
              <option value="5">5 Stars (Excellent)</option>
              <option value="4">4 Stars (Very Good)</option>
              <option value="3">3 Stars (Good)</option>
              <option value="2">2 Stars (Fair)</option>
              <option value="1">1 Star (Poor)</option>
            </select>
          </div>

          {/* Language Filter */}
          <div>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-xs text-[#172033] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="all">All Languages</option>
              <option value="en">English (EN)</option>
              <option value="hinglish">Hinglish</option>
              <option value="hi">Hindi (हिंदी)</option>
            </select>
          </div>

          {/* QR Source Filter */}
          <div>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAF1] text-xs text-[#172033] bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20"
            >
              <option value="all">All QR Placements</option>
              {qrCodes.map((qr) => (
                <option key={qr.id} value={qr.code}>
                  {qr.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Second Row: Sort & Reset */}
        <div className="flex items-center justify-between pt-2 border-t border-[#E5EAF1] text-xs">
          <div className="flex items-center gap-2 text-[#64748B]">
            <span>Showing: <strong className="text-[#172033]">{filteredSubmissions.length}</strong> of {submissions.length} submissions</span>
            {isFiltered && (
              <button
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold ml-2"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Filters</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[#64748B]">Sort:</span>
            <button
              onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
              className="font-bold text-[#142D4E] hover:underline"
            >
              {sortOrder === 'newest' ? 'Newest First ↓' : 'Oldest First ↑'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Feedback Table (Desktop) */}
      <div className="hidden md:block overflow-x-auto rounded-3xl border border-[#E5EAF1] bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F7F9FC] border-b border-[#E5EAF1] text-[#64748B] font-bold uppercase tracking-wider">
              <th className="py-3.5 px-4">Guest ID</th>
              <th className="py-3.5 px-4">Rating</th>
              <th className="py-3.5 px-4">Language</th>
              <th className="py-3.5 px-4">QR Source</th>
              <th className="py-3.5 px-4">Date & Time</th>
              <th className="py-3.5 px-4">AI Generated Review</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF1]">
            {filteredSubmissions.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-slate-400">
                  No feedback matching the selected filters
                </td>
              </tr>
            ) : (
              filteredSubmissions.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70 transition">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#142D4E]">{item.id}</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 font-bold text-slate-800">
                      <span>{item.rating}.0</span>
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant="neutral" size="sm">
                      {item.language.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-[#64748B] font-medium max-w-[140px] truncate">
                    {item.qrSource}
                  </td>
                  <td className="py-3.5 px-4 text-[#64748B]">
                    {new Date(item.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-3.5 px-4 max-w-sm">
                    <p className="truncate text-slate-700 font-medium" title={item.generatedReview}>
                      {item.generatedReview || 'No review generated'}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    {item.clickedGoogleRedirect ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Google Redirect</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Internal Only</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Feedback Cards */}
      <div className="md:hidden space-y-3">
        {filteredSubmissions.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-3xl border border-dashed border-slate-300">
            No matching feedback found
          </div>
        ) : (
          filteredSubmissions.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="p-4 bg-white rounded-3xl border border-[#E5EAF1] shadow-xs active:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono font-bold text-xs text-[#142D4E]">{item.id}</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-800">{item.rating}.0</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
              </div>

              <p className="text-xs text-slate-700 line-clamp-2 leading-relaxed">
                {item.generatedReview || item.customComment || 'No feedback comment'}
              </p>

              <div className="mt-3 pt-2.5 border-t border-[#E5EAF1] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>{item.qrSource}</span>
                <span className={item.clickedGoogleRedirect ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
                  {item.clickedGoogleRedirect ? 'Google Link Clicked' : 'Internal Only'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Feedback Detail Modal */}
      <FeedbackDetailModal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        feedback={selectedItem}
      />
    </div>
  );
};
