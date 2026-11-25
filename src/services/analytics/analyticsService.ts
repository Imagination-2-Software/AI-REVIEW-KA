import { FeedbackSubmission, QRCodeData } from '../../types';

export interface AnalyticsMetrics {
  totalScans: number;
  totalSubmissions: number;
  aiReviewsGenerated: number;
  googleClicks: number;
  averageRating: number;
  conversionRate: number; // Submissions / Scans %
  googleClickRate: number; // Google Clicks / Submissions %
  ratingCounts: {
    1: number;
    2: number;
    3: number;
    4: number;
    5: number;
  };
  ratingDistribution: {
    stars: string;
    count: number;
    percentage: number;
    color: string;
  }[];
  trendData: {
    date: string;
    submissions: number;
    googleClicks: number;
    avgRating: number;
  }[];
  qrPerformance: {
    name: string;
    code: string;
    scans: number;
    submissions: number;
    conversion: number;
  }[];
  categorySentiment: {
    category: string;
    positive: number;
    neutral: number;
    needsImprovement: number;
  }[];
}

export type TimeRange = '7days' | '30days' | '90days' | 'all';

export const analyticsService = {
  getFilteredSubmissions(submissions: FeedbackSubmission[], timeRange: TimeRange): FeedbackSubmission[] {
    if (timeRange === 'all') return submissions;

    const now = new Date();
    const days = timeRange === '7days' ? 7 : timeRange === '30days' ? 30 : 90;
    const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

    return submissions.filter((item) => new Date(item.timestamp) >= cutoff);
  },

  calculateMetrics(
    submissions: FeedbackSubmission[],
    qrCodes: QRCodeData[],
    timeRange: TimeRange = 'all'
  ): AnalyticsMetrics {
    const filteredSubs = this.getFilteredSubmissions(submissions, timeRange);

    const totalScans = qrCodes.reduce((sum, qr) => sum + (qr.scansCount || 0), 0);
    const totalSubmissions = filteredSubs.length;
    const aiReviewsGenerated = filteredSubs.filter((s) => s.generatedReview && s.generatedReview.length > 0).length;
    const googleClicks = filteredSubs.filter((s) => s.clickedGoogleRedirect).length;

    const ratingSum = filteredSubs.reduce((acc, curr) => acc + curr.rating, 0);
    const averageRating = totalSubmissions > 0 ? Number((ratingSum / totalSubmissions).toFixed(1)) : 0;

    const conversionRate = totalScans > 0 ? Number(((totalSubmissions / totalScans) * 100).toFixed(1)) : 0;
    const googleClickRate = totalSubmissions > 0 ? Number(((googleClicks / totalSubmissions) * 100).toFixed(1)) : 0;

    const ratingCounts = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    filteredSubs.forEach((s) => {
      if (s.rating >= 1 && s.rating <= 5) {
        ratingCounts[s.rating as 1 | 2 | 3 | 4 | 5]++;
      }
    });

    const ratingDistribution = [
      { stars: '5 Stars', count: ratingCounts[5], percentage: totalSubmissions ? Math.round((ratingCounts[5] / totalSubmissions) * 100) : 0, color: '#16A34A' },
      { stars: '4 Stars', count: ratingCounts[4], percentage: totalSubmissions ? Math.round((ratingCounts[4] / totalSubmissions) * 100) : 0, color: '#2563EB' },
      { stars: '3 Stars', count: ratingCounts[3], percentage: totalSubmissions ? Math.round((ratingCounts[3] / totalSubmissions) * 100) : 0, color: '#F59E0B' },
      { stars: '2 Stars', count: ratingCounts[2], percentage: totalSubmissions ? Math.round((ratingCounts[2] / totalSubmissions) * 100) : 0, color: '#EA580C' },
      { stars: '1 Star', count: ratingCounts[1], percentage: totalSubmissions ? Math.round((ratingCounts[1] / totalSubmissions) * 100) : 0, color: '#DC2626' },
    ];

    // Build timeline trend data by date
    const dateMap = new Map<string, { submissions: number; googleClicks: number; ratingTotal: number }>();

    filteredSubs.forEach((item) => {
      const dateStr = new Date(item.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const existing = dateMap.get(dateStr) || { submissions: 0, googleClicks: 0, ratingTotal: 0 };
      existing.submissions += 1;
      if (item.clickedGoogleRedirect) existing.googleClicks += 1;
      existing.ratingTotal += item.rating;
      dateMap.set(dateStr, existing);
    });

    // Provide default last 7 days timeline if low sample
    const trendData: { date: string; submissions: number; googleClicks: number; avgRating: number }[] = [];
    if (dateMap.size === 0) {
      trendData.push({ date: 'Today', submissions: 0, googleClicks: 0, avgRating: 0 });
    } else {
      dateMap.forEach((val, key) => {
        trendData.push({
          date: key,
          submissions: val.submissions,
          googleClicks: val.googleClicks,
          avgRating: Number((val.ratingTotal / val.submissions).toFixed(1)),
        });
      });
    }

    // QR Code performance mapping
    const qrPerformance = qrCodes.map((qr) => {
      const subsFromThisQR = filteredSubs.length;
      const conv = qr.scansCount > 0 ? Number(((subsFromThisQR / qr.scansCount) * 100).toFixed(1)) : 0;
      return {
        name: 'Hotel Official QR',
        code: qr.code,
        scans: qr.scansCount,
        submissions: subsFromThisQR,
        conversion: conv,
      };
    });

    // Category sentiment breakdown
    const categorySentiment = [
      { category: 'Room Quality', positive: 0, neutral: 0, needsImprovement: 0 },
      { category: 'Food & Dining', positive: 0, neutral: 0, needsImprovement: 0 },
      { category: 'Staff Behaviour', positive: 0, neutral: 0, needsImprovement: 0 },
      { category: 'Cleanliness', positive: 0, neutral: 0, needsImprovement: 0 },
      { category: 'Location', positive: 0, neutral: 0, needsImprovement: 0 },
      { category: 'Hospitality', positive: 0, neutral: 0, needsImprovement: 0 },
    ];

    filteredSubs.forEach((sub) => {
      const checkCategory = (items: string[] | undefined, catIndex: number) => {
        if (!items) return;
        items.forEach((item) => {
          const lower = item.toLowerCase();
          if (lower.includes('need') || lower.includes('slow') || lower.includes('dusting') || lower.includes('traffic')) {
            categorySentiment[catIndex].needsImprovement += 1;
          } else if (lower.includes('average') || lower.includes('decent') || lower.includes('satisfactory') || lower.includes('standard')) {
            categorySentiment[catIndex].neutral += 1;
          } else {
            categorySentiment[catIndex].positive += 1;
          }
        });
      };

      checkCategory(sub.categories.roomQuality, 0);
      checkCategory(sub.categories.foodDining, 1);
      checkCategory(sub.categories.staffBehaviour, 2);
      checkCategory(sub.categories.cleanliness, 3);
      checkCategory(sub.categories.location, 4);
      checkCategory(sub.categories.hospitality, 5);
    });

    return {
      totalScans,
      totalSubmissions,
      aiReviewsGenerated,
      googleClicks,
      averageRating,
      conversionRate,
      googleClickRate,
      ratingCounts,
      ratingDistribution,
      trendData,
      qrPerformance,
      categorySentiment,
    };
  },

  /**
   * Generates and downloads real CSV of feedback entries
   */
  exportFeedbackToCSV(submissions: FeedbackSubmission[]): void {
    const headers = [
      'Guest ID',
      'Date & Time',
      'Rating (Stars)',
      'Language',
      'QR Placement Source',
      'Selected Aspects',
      'Guest Custom Comments',
      'Generated Review',
      'Copied Review',
      'Clicked Google Link',
    ];

    const rows = submissions.map((s) => {
      const allAspects = Object.values(s.categories)
        .filter((arr): arr is string[] => Array.isArray(arr))
        .flat()
        .join('; ');

      const escape = (val: unknown) => {
        const str = String(val ?? '').replace(/"/g, '""');
        return `"${str}"`;
      };

      return [
        escape(s.id),
        escape(new Date(s.timestamp).toLocaleString()),
        escape(s.rating),
        escape(s.language.toUpperCase()),
        escape(s.qrSource),
        escape(allAspects),
        escape(s.customComment || ''),
        escape(s.generatedReview),
        escape(s.copiedReview ? 'YES' : 'NO'),
        escape(s.clickedGoogleRedirect ? 'YES' : 'NO'),
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `kashi_anupam_feedback_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};
