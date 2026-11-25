import React, { useState } from 'react';
import { FeedbackSubmission } from '../../types';
import { Star, Eye, ExternalLink, Check, Copy } from 'lucide-react';
import { Badge } from '../common/Badge';
import { FeedbackDetailModal } from './FeedbackDetailModal';

interface RecentActivityTableProps {
  submissions: FeedbackSubmission[];
  maxRows?: number;
}

export const RecentActivityTable: React.FC<RecentActivityTableProps> = ({
  submissions,
  maxRows = 6,
}) => {
  const [selectedItem, setSelectedItem] = useState<FeedbackSubmission | null>(null);

  const displayedList = maxRows ? submissions.slice(0, maxRows) : submissions;

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[#E5EAF1] bg-white shadow-xs">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F7F9FC] border-b border-[#E5EAF1] text-[#64748B] font-bold uppercase tracking-wider">
              <th className="py-3 px-4">Guest ID</th>
              <th className="py-3 px-4">Rating</th>
              <th className="py-3 px-4">Language</th>
              <th className="py-3 px-4">Placement / QR</th>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">AI Review</th>
              <th className="py-3 px-4">Google Redirect</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5EAF1]">
            {displayedList.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No guest feedback recorded yet
                </td>
              </tr>
            ) : (
              displayedList.map((item) => (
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
                  <td className="py-3.5 px-4 text-[#64748B] font-medium">{item.qrSource}</td>
                  <td className="py-3.5 px-4 text-[#64748B]">
                    {new Date(item.timestamp).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="truncate text-slate-700 font-medium" title={item.generatedReview}>
                      {item.generatedReview || 'None'}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    {item.clickedGoogleRedirect ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Redirected</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">Pending</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setSelectedItem(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-blue-600 hover:bg-blue-50 font-semibold transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {displayedList.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400 bg-white rounded-2xl border border-dashed border-slate-300">
            No feedback entries found
          </div>
        ) : (
          displayedList.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="p-4 bg-white rounded-2xl border border-[#E5EAF1] shadow-xs active:bg-slate-50 transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-xs text-[#142D4E]">{item.id}</span>
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-800">{item.rating}.0</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                </div>
              </div>

              <p className="text-xs text-slate-700 mt-2 line-clamp-2 leading-relaxed">
                {item.generatedReview || item.customComment || 'No generated review'}
              </p>

              <div className="mt-3 pt-2.5 border-t border-[#E5EAF1] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>{item.qrSource}</span>
                <span className={item.clickedGoogleRedirect ? 'text-emerald-600 font-bold' : 'text-slate-400'}>
                  {item.clickedGoogleRedirect ? 'Google Link Clicked' : 'No Google Click'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      <FeedbackDetailModal
        isOpen={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        feedback={selectedItem}
      />
    </>
  );
};
