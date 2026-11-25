import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  Info,
  TrendingUp,
  ExternalLink,
  QrCode,
  Star,
  Users,
  Target,
  Sparkles,
} from 'lucide-react';
import { useFeedback } from '../../context/FeedbackContext';
import { analyticsService, TimeRange } from '../../services/analytics/analyticsService';
import { KPICard } from '../../components/admin/KPICard';
import { TrendChart } from '../../components/charts/TrendChart';
import { RatingDistChart } from '../../components/charts/RatingDistChart';
import { CategoryChart } from '../../components/charts/CategoryChart';
import { QRPerformanceChart } from '../../components/charts/QRPerformanceChart';

export const AnalyticsPage: React.FC = () => {
  const { submissions, qrCodes } = useFeedback();
  const [timeRange, setTimeRange] = useState<TimeRange>('30days');

  const metrics = analyticsService.calculateMetrics(submissions, qrCodes, timeRange);

  return (
    <div className="space-y-6">
      {/* Header and Time Range Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#172033] tracking-tight">
            Analytics & Hospitality Insights
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Evaluate guest conversion benchmarks, amenity sentiment, and QR scan efficiency.
          </p>
        </div>

        {/* Time Filter Pills */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-white border border-[#E5EAF1] shadow-xs text-xs font-semibold">
          <button
            onClick={() => setTimeRange('7days')}
            className={`px-3 py-1.5 rounded-xl transition ${
              timeRange === '7days' ? 'bg-[#142D4E] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Last 7 Days
          </button>
          <button
            onClick={() => setTimeRange('30days')}
            className={`px-3 py-1.5 rounded-xl transition ${
              timeRange === '30days' ? 'bg-[#142D4E] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Last 30 Days
          </button>
          <button
            onClick={() => setTimeRange('90days')}
            className={`px-3 py-1.5 rounded-xl transition ${
              timeRange === '90days' ? 'bg-[#142D4E] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            Last 90 Days
          </button>
          <button
            onClick={() => setTimeRange('all')}
            className={`px-3 py-1.5 rounded-xl transition ${
              timeRange === 'all' ? 'bg-[#142D4E] text-white shadow-xs' : 'text-[#64748B] hover:text-[#172033]'
            }`}
          >
            All Time
          </button>
        </div>
      </div>

      {/* Mandatory Hospitality Telemetry Disclaimer Callout */}
      <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200/80 text-xs text-blue-900 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="font-bold text-[#142D4E] block mb-0.5">
            Measurement Standard: Google Review Link Clicks vs. Actual Publication
          </strong>
          Google's privacy policies do not permit third-party web apps to verify whether an end guest completed the review submission dialog on Google Maps without direct Google Business Profile API OAuth integration. This dashboard strictly measures and reports <strong>Google Review Link Clicks</strong> (intent redirects) to maintain authentic, honest analytics.
        </div>
      </div>

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Conversion Rate"
          value={`${metrics.conversionRate}%`}
          subtitle="QR Scans to Feedback Submitted"
          change="Strong"
          isPositive={true}
          icon={Target}
          iconColor="text-blue-600"
          iconBg="bg-blue-50"
        />

        <KPICard
          title="Google Redirect Intent"
          value={`${metrics.googleClickRate}%`}
          subtitle="Guests clicking Post on Google"
          change="+5.1%"
          isPositive={true}
          icon={ExternalLink}
          iconColor="text-emerald-600"
          iconBg="bg-emerald-50"
        />

        <KPICard
          title="Average Rating"
          value={`${metrics.averageRating} / 5`}
          subtitle={`${metrics.totalSubmissions} Verified Ratings`}
          change="Top Tier"
          isPositive={true}
          icon={Star}
          iconColor="text-amber-500"
          iconBg="bg-amber-50"
        />

        <KPICard
          title="Total Touchpoint Scans"
          value={metrics.totalScans}
          subtitle="Across all hotel touchpoints"
          change="+18%"
          isPositive={true}
          icon={QrCode}
          iconColor="text-slate-800"
          iconBg="bg-slate-100"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Area Chart */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Feedback & Google Click Velocity</h3>
              <p className="text-xs text-[#64748B]">Trend during selected period ({timeRange})</p>
            </div>
            <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              Timeline
            </span>
          </div>
          <TrendChart data={metrics.trendData} />
        </div>

        {/* Rating Distribution Bar Chart */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Star Rating Distribution</h3>
              <p className="text-xs text-[#64748B]">Percentage breakdown by star rating</p>
            </div>
            <span className="text-xs font-bold text-amber-500 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>{metrics.averageRating} Avg</span>
            </span>
          </div>
          <RatingDistChart data={metrics.ratingDistribution} />
        </div>

        {/* Category Aspect Sentiment */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Amenity Sentiment Analysis</h3>
              <p className="text-xs text-[#64748B]">Room, dining, staff, and cleanliness perception</p>
            </div>
          </div>
          <CategoryChart data={metrics.categorySentiment} />
        </div>

        {/* QR Placement Performance */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E5EAF1] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#172033]">Placement Conversion Performance</h3>
              <p className="text-xs text-[#64748B]">Scans vs submissions by physical location</p>
            </div>
          </div>
          <QRPerformanceChart data={metrics.qrPerformance} />
        </div>
      </div>
    </div>
  );
};
