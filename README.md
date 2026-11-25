# Kashi Anupam Hotel — AI QR Review Generator

A mobile-first, AI-powered hospitality feedback and Google Review generation platform crafted specifically for **Kashi Anupam Hotel** (NH-29, Tilmapur, Ashapur Road, Varanasi, Uttar Pradesh).

The platform bridges real-world hotel guest experiences with verified digital word-of-mouth by allowing guests to scan location-specific QR codes (reception desk, restaurant tables, deluxe rooms, express checkout), select authentic aspects of their stay, and generate natural, nuanced Google reviews in **English**, **Hindi (हिंदी)**, or **Hinglish** before 1-click posting to Google Maps.

---

## 🌟 Key Highlights & Features

### 1. Mobile-First Guest Review Experience (`/review`)
- **Screen 1: Welcome Screen**: Branded luxury hospitality landing with dynamic location tracking (`?source=reception`, `?source=restaurant`, `?source=room`).
- **Screen 2: Interactive Star Rating**: 5 responsive, touch-friendly rating stars (min 44px targets) with real-time semantic sentiment descriptions:
  - `1 - Poor` (Constructive reflection)
  - `2 - Fair`
  - `3 - Good`
  - `4 - Very Good`
  - `5 - Excellent`
  - **Zero Review Gating**: Guests selecting 1-5 stars all receive equal, transparent access to Google review redirection.
- **Screen 3: Experience Details & Language Selection**:
  - Multi-select interactive category chips across **7 Key Dimensions**:
    - *Room Quality* (Comfortable Bed, Clean & Fresh, Spacious, AC/Heating, etc.)
    - *Food & Dining* (Delicious Food, Fresh Breakfast, Hygiene, etc.)
    - *Staff Behaviour* (Polite & Courteous, Quick Response, Helpful, etc.)
    - *Cleanliness* (Spotless Linens, Sparkling Bathrooms, etc.)
    - *Location & Accessibility* (NH-29 Highway Access, Safe Parking, Peaceful, etc.)
    - *Hospitality & Care* (Felt Like Home, Warm Welcome, Family Friendly, etc.)
    - *Overall Experience* (Highly Recommend, Value for Money, Memorable Trip, etc.)
  - **Language Selector**: English, Hindi, and conversational Hinglish.
  - **Optional Comments Field**: Free-form guest notes seamlessly integrated into the generated review.
- **Screen 4: AI Review Generator**:
  - Animated progressive loading steps (*"Understanding your experience..."*, *"Preparing your review..."*, *"Making it sound natural..."*).
  - Client-side generative engine strictly synthesizes guest-selected inputs (no fabricated amenities or false claims).
  - **Interactive Action Suite**:
    - **Regenerate Review**: Generates diverse natural variations on demand without losing guest inputs.
    - **Edit Review**: In-place textarea editing with live word count tracking.
    - **Copy Review**: Instant clipboard copy with animated success toast.
    - **Post on Google**: Confetti burst celebration, automatic review copy, and opens configured Google Review link in a new tab.
- **Screen 5: Thank You & Blessings Page (`/review/success`)**:
  - Heartfelt Varanasi pilgrimage blessings (*"Har Har Mahadev!"*).
  - Direct link back to the hotel website.

---

### 2. Hotel Administration & SaaS Portal (`/admin/*`)
- **Admin Authentication (`/admin/login`)**:
  - Secure mock session layer with persistent local storage.
  - Show/hide password toggle, remember-me support, and a **1-click "Autofill Demo" button**.
  - **Demo Credentials**:
    - Email: `admin@kashianupam.com`
    - Password: `admin123`
- **Executive Dashboard (`/admin/dashboard`)**:
  - 5 High-Impact KPI Cards: Total QR Scans, Total Feedback Submissions, AI Reviews Generated, Google Review Clicks, and Average Guest Rating.
  - Interactive **Recharts** visualizations:
    - *Feedback & Google Redirection Trends* (Area chart)
    - *Star Rating Distribution* (Horizontal Bar chart)
    - *Experience Aspect Sentiment* (Grouped Bar chart across 6 hotel categories)
    - *QR Placement Performance* (Scans vs. Submissions comparison)
  - Recent activity feed with responsive desktop table and mobile cards.
- **Single Permanent Hotel QR Code (`/admin/qr-codes`)**:
  - One unified permanent QR code for the entire hotel property.
  - Permanently redirects guests to `/review` to rate all hotel amenities (Rooms, Dining, Staff, Cleanliness, Hospitality).
  - **Print-Ready Branded PNG Downloader**: High-resolution 300+ DPI framed card with luxury logo and CTA.
  - **Print QR Standee**: Formatted direct browser print dialog for acrylic table tents and keycard sleeves.
  - **Copy QR Link**: Instant clipboard copy of the permanent URL.
  - **Real-Time Telemetry**: Total Scans, Total Submissions, and Scan-to-Feedback Conversion Rate.
  - **Accidental Deletion Protection**: Permanent system asset with zero deletion risk.
- **Guest Feedback Management (`/admin/feedback`)**:
  - Comprehensive feedback ledger with anonymous Guest IDs (`GST-####`).
  - Multi-dimensional filters: Star Rating, Language, QR Placement, and Search query.
  - Sort by Newest / Oldest.
  - **Real CSV Export**: Generates and downloads standard CSV spreadsheet with full metadata.
  - **Feedback Detail Modal**: Deep dive into individual guest records, category selections, custom comments, and generated reviews.
- **Analytics & Hospitality Insights (`/admin/analytics`)**:
  - Filter by Last 7 Days, Last 30 Days, Last 90 Days, or All Time.
  - Clear telemetry disclaimer differentiating Google Link Clicks (intent redirects) from external Google Maps published reviews.
- **Hotel Profile Settings (`/admin/hotel-profile`)**:
  - Configurable Hotel Name, Address, Contact, Website URL, and **Google Review URL**.
  - Localized welcome and thank-you messaging.
- **System Settings (`/admin/settings`)**:
  - AI Review Tone selector (Warm, Formal, Enthusiastic, Casual).
  - Target word limit selector (Concise ~40 words, Balanced ~70 words, Detailed ~100 words).
  - QR Code frame text and color styling.
  - Reset all demo data to default button.

---

## 🏗️ Project Folder Structure

```
c:/Users/wanderwithsky/OneDrive/Desktop/AI-QR_GEN/
├── public/
│   └── hotel-icon.svg             # Branded vector icon
├── src/
│   ├── assets/                    # Static assets
│   ├── components/
│   │   ├── admin/                 # Admin layout, sidebar, navbar, KPI cards, tables, modals
│   │   │   ├── AdminLayout.tsx
│   │   │   ├── AdminNavbar.tsx
│   │   │   ├── AdminSidebar.tsx
│   │   │   ├── FeedbackDetailModal.tsx
│   │   │   ├── KPICard.tsx
│   │   │   ├── QRCodeModal.tsx
│   │   │   └── RecentActivityTable.tsx
│   │   ├── charts/                # Recharts visualizations
│   │   │   ├── CategoryChart.tsx
│   │   │   ├── QRPerformanceChart.tsx
│   │   │   ├── RatingDistChart.tsx
│   │   │   └── TrendChart.tsx
│   │   ├── common/                # Reusable UI primitives
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── ConfirmModal.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Skeleton.tsx
│   │   └── guest/                 # Guest experience components
│   │       ├── CategorySelector.tsx
│   │       ├── GuestHeader.tsx
│   │       ├── LanguageSelector.tsx
│   │       ├── ReviewGeneratorCard.tsx
│   │       └── StarRating.tsx
│   ├── context/                   # Global React state providers
│   │   ├── AuthContext.tsx
│   │   ├── FeedbackContext.tsx
│   │   ├── HotelContext.tsx
│   │   └── ToastContext.tsx
│   ├── data/
│   │   └── defaultData.ts         # Prepopulated realistic hotel data & initial QR codes
│   ├── pages/
│   │   ├── admin/                 # Admin route pages
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   ├── AdminLoginPage.tsx
│   │   │   ├── AnalyticsPage.tsx
│   │   │   ├── FeedbackPage.tsx
│   │   │   ├── HotelProfilePage.tsx
│   │   │   └── SettingsPage.tsx
│   │   └── guest/                 # Guest route pages
│   │       ├── LandingPage.tsx
│   │       ├── ReviewPage.tsx
│   │       └── ReviewSuccessPage.tsx
│   ├── routes/
│   │   ├── AppRoutes.tsx          # React Router setup with code splitting
│   │   └── ProtectedRoute.tsx     # Admin authentication gate
│   ├── services/
│   │   ├── ai/
│   │   │   └── geminiService.ts   # AI review synthesis engine & Gemini backend adapter
│   │   ├── analytics/
│   │   │   └── analyticsService.ts# Telemetry metrics, filters, and CSV export
│   │   ├── qr/
│   │   │   └── qrService.ts       # QR URL generation and canvas PNG exporter
│   │   └── storage/
│   │       └── localStorageService.ts # LocalStorage demo persistence
│   ├── types/
│   │   └── index.ts               # Strict TypeScript definitions
│   ├── App.tsx                    # Top-level application with providers
│   ├── index.css                  # Tailwind CSS styling and theme
│   ├── main.tsx                   # React 18 DOM mount
│   └── vite-env.d.ts              # Vite TypeScript declarations
├── index.html                     # HTML shell with Google fonts
├── package.json                   # Dependencies and scripts
├── tsconfig.json                  # Strict TypeScript configuration
└── vite.config.ts                 # Vite + React + Tailwind v4 setup
```

---

## 🚀 Running the Project Locally

1. **Install dependencies** (already installed in workspace):
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. **Build for production**:
   ```bash
   npm run build
   ```

4. **Preview production build**:
   ```bash
   npm run preview
   ```

---

## 🔑 Demo Admin Credentials

- **URL**: `http://localhost:5173/admin/login`
- **Email**: `admin@kashianupam.com`
- **Password**: `admin123`
*(A convenient "Autofill Demo" button is provided on the login page for instantaneous testing).*

---

## 🔮 Phase 2: Future Backend & API Integration Roadmap

The application architecture has been specifically prepared with modular services to integrate future backend components seamlessly:

1. **Gemini API Integration**:
   - The interface in `src/services/ai/geminiService.ts` is ready to connect to a secure backend endpoint (e.g. `POST /api/ai/generate-review` on Node.js/Supabase Edge Functions) using `@google/genai` and `gemini-2.5-flash`.
   - Never exposes API keys in frontend client bundles.
2. **Supabase Database & Authentication**:
   - Replace `localStorageService.ts` and `AuthContext.tsx` with Supabase PostgreSQL client and `@supabase/auth-helpers-react`.
3. **Google Business Profile OAuth API**:
   - Connect to Google My Business API to pull live published reviews, response metrics, and star updates directly into the admin dashboard.
4. **Multi-Hotel SaaS Tenancy**:
   - Organization / Property switching architecture for hospitality management chains.
