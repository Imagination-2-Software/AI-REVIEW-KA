import React from 'react';
import { Link } from 'react-router-dom';
import {
  QrCode,
  MessageSquare,
  Sparkles,
  ExternalLink,
  Star,
  Award,
} from 'lucide-react';
import { useFeedback } from '../../context/FeedbackContext';
import { useHotel } from '../../context/HotelContext';
import { analyticsService } from '../../services/analytics/analyticsService';
import { KPICard } from '../../components/admin/KPICard';
import { TrendChart } from '../../components/charts/TrendChart';
import { RatingDistChart } from '../../components/charts/RatingDistChart';
import { CategoryChart } from '../../components/charts/CategoryChart';
import { QRPerformanceChart } from '../../components/charts/QRPerformanceChart';
import { RecentActivityTable } from '../../components/admin/RecentActivityTable';
import { Button } from '../../components/common/Button';

export const AdminDashboardPage: React.FC = () => {
  const { submissions, qrCodes } = useFeedback();
  const { profile } = useHotel();

  // Compute live metrics
  const metrics = analyticsService.calculateMetrics(submissions, qrCodes, 'all');

  return (
    <div className="space-y-6">
      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-[#142D4E] to-[#1E3A8A] rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
            Hospitality Intelligence
          </span>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1">
            Welcome, {profile.name} Administration
          </h2>
          <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-xl leading-relaxed">
            Real-time guest feedback telemetry, AI review synthesis, and Google Maps conversion tracking for your Varanasi property.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Link to="/admin/qr-codes">
            <Button
              variant="white"
              size="md"
              leftIcon={<QrCode className="w-4 h-4 text-[#142D4E]" />}
              className="font-bold shadow-md text-[#142D4E] hover:text-[#0F223D]"
            >
              Official Hotel QR
            </Button>
          </Link>
        </div>
      </div>

      {/* 5 KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        <KPICard
          title="Total QR Scans"
          value={metrics.totalScans}
          subtitle="Across all physical placements"
          change="+14.2%"
          isPositive={true}
          icon={QrCode}
          iconColor="text-[#142D4E]"
          iconBg="bg-slate-100"
        />
        <KPICard
          title="Feedback Received"
          value={metrics.totalSubmissions}
          subtitle={`${metrics.conversionRate}% scan-to-feedback rate`}
          change="+8.6%"
          isPositive={true}
          icon={MessageSquare}
          iconColor="text-[#2563EB]"
          iconBg="bg-blue-50"
        />
        <KPICard
          title="AI Reviews Crafted"
          value={metrics.aiReviewsGenerated}
          subtitle="Natural personalized drafts"
          change="+19.1%"
          isPositive={true}
          icon={Sparkles}
          iconColor="text-purple-600"
          iconBg="bg-purple-50"
        />
        <KPICard
          title="Google Clicks"
          value={metrics.googleClicks}
          subtitle={`${metrics.googleClickRate}% conversion rate`}
          change="+12.4%"
          isPositive={true}
          icon={ExternalLink}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
        />
        <div className="col-span-2 lg:col-span-1">
          <KPICard
            title="Avg Guest Rating"
            value={`${metrics.averageRating} / 5.0`}
            subtitle="Based on authentic stays"
            change="Strong"
            isPositive={true}
            icon={Star}
            iconColor="text-amber-500"
            iconBg="bg-amber-50"
          />
        </div>
      </div>

      {/* Primary Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart (2 Cols) */}
        <div className="lg:col-span-2 bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Feedback & Google Redirection Trends</h3>
              <p className="text-xs text-[#64748B]">Volume of completed reviews over time</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              Live Feed
            </span>
          </div>
          <TrendChart data={metrics.trendData} />
        </div>

        {/* Rating Distribution (1 Col) */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Rating Distribution</h3>
              <p className="text-xs text-[#64748B]">Verified star ratings breakdown</p>
            </div>
            <div className="flex items-center text-xs font-bold text-amber-500">
              <Star className="w-3.5 h-3.5 fill-amber-400 mr-1" />
              <span>{metrics.averageRating} Avg</span>
            </div>
          </div>
          <RatingDistChart data={metrics.ratingDistribution} />
        </div>
      </div>

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Aspect Sentiment */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Experience Aspect Sentiment</h3>
              <p className="text-xs text-[#64748B]">Sentiment distribution across key hotel amenities</p>
            </div>
          </div>
          <CategoryChart data={metrics.categorySentiment} />
        </div>

        {/* QR Placement Performance */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">QR Placement Performance</h3>
              <p className="text-xs text-[#64748B]">Scans vs feedback submissions per touchpoint</p>
            </div>
          </div>
          <QRPerformanceChart data={metrics.qrPerformance} />
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#172033]">Recent Guest Submissions</h3>
            <p className="text-xs text-[#64748B]">Latest verified feedback entries from hotel guests</p>
          </div>
          <span className="text-xs font-semibold text-blue-600">
            {submissions.length} Total Records
          </span>
        </div>

        <RecentActivityTable submissions={submissions} maxRows={5} />
      </div>
    </div>
  );
};
