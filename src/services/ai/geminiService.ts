import { StarRatingValue, ReviewLanguage, AppSettings } from '../../types';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { reviewsService } from '../supabase/reviews.service';

export interface AIReviewPromptInput {
  hotelName: string;
  rating: StarRatingValue;
  categories: {
    roomQuality?: string[];
    foodDining?: string[];
    staffBehaviour?: string[];
    cleanliness?: string[];
    location?: string[];
    hospitality?: string[];
    overall?: string[];
    [key: string]: string[] | undefined;
  };
  customComment?: string;
  language: ReviewLanguage;
  tone?: AppSettings['reviewTone'];
  length?: AppSettings['reviewLength'];
  variationSeed?: number;
  supabaseHotelId?: string | null;
  feedbackId?: string | null;
  qrSource?: string;
}

export interface AIReviewResult {
  review: string;
  feedbackId?: string;
  reviewId?: string;
  source: 'gemini-edge-function' | 'local-fallback';
}

const GENERATED_HISTORY_KEY = 'kashi_generated_review_hashes';
const MAX_LOCAL_HISTORY = 1000;

/**
 * PRODUCTION ARCHITECTURE NOTE FOR FUTURE BACKEND INTEGRATION (100,000+ UNIQUE SEO REVIEWS):
 * -----------------------------------------------------------------------------------------
 * When connecting to Gemini in production, the frontend calls a secure backend endpoint
 * (such as a Supabase Edge Function or Express/Next.js API route):
 *
 * System Prompt for Gemini (`gemini-2.5-flash`, temperature: 1.0, topP: 0.95):
 * "You are an authentic hospitality review writer for Kashi Anupam Hotel (NH-29, Tilmapur,
 * Ashapur Road, Varanasi). Write a natural, human-sounding Google review (55-95 words)
 * strictly based on the guest's selected star rating, MCQ choices, and custom note.
 * Naturally weave local Varanasi hospitality SEO keywords (such as Kashi Anupam Hotel,
 * Varanasi stay, Ashapur Road, Tilmapur, clean rooms, hygienic dining, family-friendly hotel
 * in Varanasi, courteous staff) ONLY where they match the guest's actual selections.
 * Never invent unmentioned amenities or contradict negative feedback. Vary sentence structure,
 * openings, transitions, and vocabulary so this review is 100% unique from all prior reviews."
 *
 * Global Uniqueness Across 1,00,000+ Guests:
 * - Store normalized SHA-256 hashes (and/or vector embeddings) of every generated review in a
 *   central database (PostgreSQL / Supabase).
 * - Before returning a review to any guest, check the database for collisions; if matched,
 *   automatically regenerate with a new nonce and recent-phrases exclusion list.
 * - NEVER expose the Gemini API key in frontend client bundles.
 */

function normalizeReviewFingerprint(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').replace(/[^\p{L}\p{N}\s]/gu, '').trim();
}

async function computeReviewSha256(text: string): Promise<string> {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(normalized);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16)}`;
}

function getGeneratedHistory(): Set<string> {
  try {
    const raw = localStorage.getItem(GENERATED_HISTORY_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveToGeneratedHistory(reviewText: string): void {
  try {
    const fingerprint = normalizeReviewFingerprint(reviewText);
    const history = Array.from(getGeneratedHistory());
    if (!history.includes(fingerprint)) {
      history.push(fingerprint);
      const trimmed = history.slice(-MAX_LOCAL_HISTORY);
      localStorage.setItem(GENERATED_HISTORY_KEY, JSON.stringify(trimmed));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function pick<T>(items: T[], salt = 0): T {
  const index = Math.abs(Math.floor(Math.random() * items.length + salt)) % items.length;
  return items[index];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const geminiService = {
  /**
   * Generates an SEO-optimized, natural, non-repeating review shaped dynamically
   * by the guest's star rating, exact MCQ category selections, and custom comment.
   */
  async generateReview(
    input: AIReviewPromptInput,
    onStepChange?: (step: string) => void
  ): Promise<AIReviewResult> {
    if (onStepChange) {
      onStepChange('Understanding your experience...');
      await new Promise((r) => setTimeout(r, 600));
      onStepChange('Optimizing your review details...');
      await new Promise((r) => setTimeout(r, 550));
      onStepChange('Crafting a unique review...');
      await new Promise((r) => setTimeout(r, 500));
    } else {
      await new Promise((r) => setTimeout(r, 750));
    }

    const {
      hotelName,
      rating,
      categories,
      customComment,
      language = 'en',
      tone,
      length,
      variationSeed = 0,
      supabaseHotelId,
      feedbackId,
      qrSource,
    } = input;

    const history = getGeneratedHistory();

    // 1. Try Production Supabase Edge Function (Gemini API + single-owner DB persistence)
    if (isSupabaseConfigured() && supabase && supabaseHotelId) {
      try {
        const { data, error } = await supabase.functions.invoke('generate-review', {
          body: {
            hotelId: supabaseHotelId,
            feedbackId: feedbackId ?? null,
            hotelName,
            rating,
            categories,
            customComment,
            language,
            tone,
            length,
            regenerationCount: variationSeed,
            qrSource: qrSource || 'Hotel Official QR',
          },
        });

        if (!error && data && data.success && typeof data.review === 'string' && data.review.trim()) {
          const remoteReview = data.review.trim();
          saveToGeneratedHistory(remoteReview);
          return {
            review: remoteReview,
            feedbackId: typeof data.feedbackId === 'string' ? data.feedbackId : undefined,
            reviewId: typeof data.reviewId === 'string' ? data.reviewId : undefined,
            source: 'gemini-edge-function',
          };
        }
      } catch {
        // Seamlessly fall back to local SEO combinatorial engine if Edge Function is unavailable
      }
    }

    let candidate = '';
    const checkRemote = Boolean(supabaseHotelId && isSupabaseConfigured());

    // Try up to 40 combinatorial passes to guarantee an unseen review locally & in Supabase
    for (let attempt = 0; attempt < 40; attempt++) {
      const salt = variationSeed * 17 + attempt * 31 + Math.floor(Math.random() * 10000);
      if (language === 'hi') {
        candidate = generateHindiSEOReview(hotelName, rating, categories, customComment, salt);
      } else if (language === 'hinglish') {
        candidate = generateHinglishSEOReview(hotelName, rating, categories, customComment, salt);
      } else {
        candidate = generateEnglishSEOReview(hotelName, rating, categories, customComment, salt);
      }

      if (history.has(normalizeReviewFingerprint(candidate))) {
        continue;
      }

      if (checkRemote && supabaseHotelId) {
        try {
          const hash = await computeReviewSha256(candidate);
          const alreadyUsed = await reviewsService.isReviewHashUsed(supabaseHotelId, hash);
          if (alreadyUsed) {
            continue;
          }
        } catch {
          // Non-blocking: fall back to local uniqueness if network/permissions fail
        }
      }

      break;
    }

    saveToGeneratedHistory(candidate);
    return {
      review: candidate,
      source: 'local-fallback',
    };
  },
};

// =================== ENGLISH SEO + MCQ REVIEW ENGINE ===================
const EN_OPTION_PHRASES: Record<string, string[]> = {
  // Room Quality
  'Comfortable Bed': ['ultra-comfortable beds for restful sleep', 'cozy, comfortable bedding after exploring Kashi', 'plush and comfortable beds'],
  'Clean & Fresh': ['clean and fresh rooms', 'crisp, fresh room ambience', 'neatly sanitized, fresh-smelling rooms'],
  'Spacious Room': ['spacious, airy rooms', 'generously sized rooms with ample space for family', 'well-proportioned, spacious accommodation'],
  'Well Maintained': ['well-maintained modern interiors', 'thoughtfully maintained room facilities', 'properly kept rooms in top condition'],
  'Great AC / Hot Water': ['reliable AC and instant hot water', 'efficient air conditioning and 24/7 hot water supply', 'great cooling and hot water comfort'],
  'Average Comfort': ['decent basic room comfort', 'standard room comfort'],
  'Needs Improvement': ['room upkeep that needs improvement', 'room maintenance that could be better'],

  // Food & Dining
  'Delicious Food': ['delicious, freshly prepared food', 'flavorful meals at the hotel dining', 'tasty local and North Indian food'],
  'Fresh Breakfast': ['a fresh, wholesome morning breakfast', 'satisfying fresh breakfast before heading out in Varanasi', 'delicious fresh breakfast options'],
  'Hygienic Dining': ['clean and hygienic dining standards', 'well-maintained, hygienic kitchen and dining area', 'spotless dining hygiene'],
  'Prompt Kitchen Service': ['prompt kitchen and room dining service', 'quick, attentive food service', 'timely kitchen delivery'],
  'Decent Taste': ['decent food taste', 'satisfactory meal quality'],
  'Needs More Variety': ['a menu that needs more food variety', 'limited dish options in dining'],

  // Staff Behaviour
  'Very Helpful': ['a very helpful hotel team', 'supportive staff always ready to assist', 'helpful staff who guided us smoothly'],
  'Polite & Courteous': ['polite and courteous staff', 'respectful, soft-spoken team members', 'courteous hospitality staff'],
  'Friendly & Welcoming': ['friendly, welcoming staff', 'warm and approachable team', 'genuinely welcoming hotel staff'],
  'Quick Response Time': ['quick response time to every request', 'prompt front-desk and housekeeping support', 'fast, attentive service'],
  'Standard Service': ['standard front-desk service', 'okay staff responsiveness'],
  'Slow Service': ['service speed that felt a bit slow', 'delayed response times from staff'],

  // Cleanliness
  'Spotless & Hygienic': ['spotless cleanliness and hygiene across the property', 'impeccably clean and hygienic premises', 'top-notch hotel cleanliness'],
  'Clean Linens & Towels': ['fresh, clean linens and towels', 'crisp bedding and sanitized towels', 'spotless bedsheets and fresh towels'],
  'Sparkling Bathrooms': ['sparkling clean, hygienic bathrooms', 'well-sanitized, spotless washrooms', 'clean and well-kept bathrooms'],
  'Moderately Clean': ['moderately clean spaces', 'acceptable general cleanliness'],
  'Requires Attention': ['cleanliness and dusting that require closer attention', 'housekeeping details that need improvement'],

  // Location & Accessibility
  'Easy Highway / Road Access': ['easy highway and road connectivity on Ashapur Road', 'convenient NH-29 Ashapur Road access', 'smooth road access near Tilmapur, Varanasi'],
  'Peaceful Environment': ['a calm, peaceful environment away from city chaos', 'quiet and serene surroundings in Varanasi', 'peaceful stay atmosphere'],
  'Convenient Cabs / Autos': ['easy availability of cabs and autos for Kashi Darshan and Sarnath', 'convenient local transport access', 'hassle-free cab and auto connectivity'],
  'Ample Safe Parking': ['ample, safe on-site parking', 'secure and spacious parking for guests', 'convenient, safe vehicle parking'],
  'A Bit Far from Ghats': ['a location slightly away from the ghats', 'some travel time required to reach the ghats'],
  'Ashapur Traffic at Peaks': ['occasional peak-hour traffic around Ashapur Road', 'busy Ashapur road traffic during peak hours'],

  // Hospitality & Care
  'Felt Like Home': ['warm hospitality that truly felt like home', 'a homely, comforting stay experience', 'at-home warmth throughout our stay'],
  'Warm Check-in Welcome': ['a warm, smooth check-in welcome', 'a gracious welcome upon arrival', 'fast and friendly check-in'],
  'Attentive Management': ['attentive hotel management', 'proactive management focused on guest comfort', 'caring, hands-on management'],
  'Family Friendly & Safe': ['a safe, family-friendly hotel environment in Varanasi', 'secure and welcoming atmosphere for families', 'ideal family-safe accommodation'],
  'Basic Hospitality': ['basic, straightforward hospitality', 'simple hospitality'],

  // Overall Experience
  'Will Highly Recommend': ['an experience we would highly recommend', 'a stay worth recommending to Varanasi visitors'],
  'Great Value for Money': ['great value for money in Varanasi', 'excellent quality for the price paid', 'affordable luxury and value for money'],
  'Memorable Varanasi Trip': ['a truly memorable Varanasi trip', 'an unforgettable Kashi pilgrimage stay'],
  'Will Visit Again': ['a place we will definitely visit again', 'our preferred hotel for future Kashi visits'],
  'Satisfactory Overall': ['a satisfactory overall stay', 'a decent overall experience'],
  'Scope for Improvement': ['clear scope for overall improvement', 'areas that need management attention'],
};

function buildEnglishCategorySentences(
  categories: AIReviewPromptInput['categories'],
  salt: number
): { positiveSentences: string[]; constructiveSentences: string[] } {
  const positivePhrases: string[] = [];
  const constructivePhrases: string[] = [];

  Object.entries(categories).forEach(([, selected]) => {
    if (!Array.isArray(selected)) return;
    selected.forEach((label) => {
      if (label === 'Not Applicable') return;
      const pool = EN_OPTION_PHRASES[label];
      const phrase = pool ? pick(pool, salt) : label.toLowerCase();

      const isNegativeOrNeutral = [
        'Average Comfort',
        'Needs Improvement',
        'Decent Taste',
        'Needs More Variety',
        'Standard Service',
        'Slow Service',
        'Moderately Clean',
        'Requires Attention',
        'A Bit Far from Ghats',
        'Ashapur Traffic at Peaks',
        'Basic Hospitality',
        'Satisfactory Overall',
        'Scope for Improvement',
      ].includes(label);

      if (isNegativeOrNeutral) {
        constructivePhrases.push(phrase);
      } else {
        positivePhrases.push(phrase);
      }
    });
  });

  const shuffledPos = shuffle(positivePhrases);
  const positiveSentences: string[] = [];
  if (shuffledPos.length > 0) {
    const firstChunk = shuffledPos.slice(0, 3);
    const intros = [
      `We especially appreciated ${joinList(firstChunk)}.`,
      `Standout highlights included ${joinList(firstChunk)}.`,
      `What made our stay special was ${joinList(firstChunk)}.`,
      `Guests looking for quality will love ${joinList(firstChunk)}.`,
    ];
    positiveSentences.push(pick(intros, salt));
  }
  if (shuffledPos.length > 3) {
    const secondChunk = shuffledPos.slice(3, 6);
    const followUps = [
      `Additionally, ${joinList(secondChunk)} made the experience even better.`,
      `Equally impressive were ${joinList(secondChunk)}.`,
      `On top of that, we loved ${joinList(secondChunk)}.`,
      `It also stood out for ${joinList(secondChunk)}.`,
    ];
    positiveSentences.push(pick(followUps, salt + 3));
  }

  const constructiveSentences: string[] = [];
  if (constructivePhrases.length > 0) {
    const chunk = shuffle(constructivePhrases).slice(0, 3);
    const templates = [
      `However, we did notice ${joinList(chunk)}.`,
      `A small note for future improvement: ${joinList(chunk)}.`,
      `That said, there is room to improve ${joinList(chunk)}.`,
    ];
    constructiveSentences.push(pick(templates, salt + 5));
  }

  return { positiveSentences, constructiveSentences };
}

function generateEnglishSEOReview(
  hotelName: string,
  rating: StarRatingValue,
  categories: AIReviewPromptInput['categories'],
  customComment: string | undefined,
  salt: number
): string {
  const customTrimmed = customComment?.trim() ? ` ${customComment.trim()}` : '';
  const { positiveSentences, constructiveSentences } = buildEnglishCategorySentences(categories, salt);
  const details = [...positiveSentences, ...constructiveSentences].join(' ');

  if (rating === 5) {
    const openings = [
      `Had an exceptional stay at ${hotelName} on Ashapur Road, Varanasi!`,
      `Choosing ${hotelName} for our Varanasi visit was one of the best decisions of our trip.`,
      `5 stars for ${hotelName} — a peaceful, well-kept hotel in Tilmapur, Varanasi.`,
      `We had a truly memorable hospitality experience at ${hotelName} in Kashi.`,
      `If you are looking for a clean, comfortable hotel in Varanasi, ${hotelName} is outstanding.`,
      `Our family stay at ${hotelName}, Varanasi exceeded every expectation.`,
      `From arrival to check-out, ${hotelName} delivered remarkable Varanasi hospitality.`,
      `A wonderful, serene hotel experience at ${hotelName} near Ashapur Road, Varanasi.`,
    ];
    const seoFallback =
      details ||
      pick(
        [
          `The rooms were spotless and comfortable, and the courteous staff took care of every detail.`,
          `Clean accommodation, warm hospitality, and a calm Varanasi atmosphere made our stay effortless.`,
          `Well-maintained facilities and attentive service created a truly relaxing experience.`,
        ],
        salt
      );
    const closings = [
      `Highly recommended for families, pilgrims, and travelers visiting Kashi and Sarnath!`,
      `One of the finest value-for-money stays in Varanasi — we will definitely return!`,
      `Thank you to the ${hotelName} team for making our Varanasi trip so comfortable.`,
      `A reliable, welcoming choice we gladly recommend to anyone traveling to Varanasi.`,
      `Looking forward to staying at ${hotelName} again on our next trip to Kashi!`,
      `Truly deserves 5 stars for its warmth, cleanliness, and guest-first care.`,
    ];
    return `${pick(openings, salt)} ${seoFallback}${customTrimmed} ${pick(closings, salt + 7)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 4) {
    const openings = [
      `Had a very pleasant and comfortable stay at ${hotelName} in Varanasi.`,
      `Very good experience at ${hotelName} on Ashapur Road, Tilmapur.`,
      `Enjoyed a peaceful, reliable stay at ${hotelName} during our Kashi visit.`,
      `A solid, family-friendly hotel stay at ${hotelName}, Varanasi.`,
      `${hotelName} offered a smooth and satisfying hospitality experience in Varanasi.`,
    ];
    const seoFallback =
      details || `The rooms were tidy, the surroundings were peaceful, and the staff was polite.`;
    const closings = [
      `Great value for money for travelers visiting Varanasi and nearby Sarnath.`,
      `Would gladly recommend ${hotelName} for a comfortable stay in Kashi.`,
      `Appreciate the warm hospitality and look forward to visiting again.`,
      `A dependable hotel choice in the Ashapur Road area of Varanasi.`,
    ];
    return `${pick(openings, salt)} ${seoFallback}${customTrimmed} ${pick(closings, salt + 7)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 3) {
    const openings = [
      `Stayed at ${hotelName} on Ashapur Road during our recent Varanasi trip.`,
      `Had an average, straightforward stay at ${hotelName}, Varanasi.`,
      `Our recent stay at ${hotelName} in Tilmapur, Varanasi was decent overall.`,
      `Visited ${hotelName} for a brief stay in Varanasi.`,
    ];
    const seoFallback = details || `Basic facilities were satisfactory for a short visit.`;
    const closings = [
      `A reasonable stopover option in Varanasi, though minor upgrades would make it much better.`,
      `With a little more focus on service consistency, ${hotelName} can offer a far better stay.`,
      `Fair enough for a quick trip, with clear scope to improve guest comfort.`,
    ];
    return `${pick(openings, salt)} ${seoFallback}${customTrimmed} ${pick(closings, salt + 7)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 2) {
    const openings = [
      `Our stay at ${hotelName} in Varanasi fell below expectations.`,
      `Unfortunately, our experience at ${hotelName} was not up to the mark.`,
      `Stayed at ${hotelName} recently and felt several areas needed attention.`,
    ];
    const seoFallback = details || `Room upkeep and service responsiveness were lacking.`;
    const closings = [
      `Hope the management addresses these gaps to improve future guest stays in Varanasi.`,
      `Sharing honest feedback so the team can work on better hospitality standards.`,
    ];
    return `${pick(openings, salt)} ${seoFallback}${customTrimmed} ${pick(closings, salt + 7)}`.replace(/\s+/g, ' ').trim();
  }

  const openings = [
    `Disappointing experience during our stay at ${hotelName}, Varanasi.`,
    `Very poor stay at ${hotelName} that did not meet basic hospitality expectations.`,
    `Had a frustrating stay at ${hotelName} on Ashapur Road.`,
  ];
  const seoFallback = details || `Cleanliness and basic guest service were far from satisfactory.`;
  const closings = [
    `Urgent management attention is needed to fix hygiene and service standards.`,
    `Immediate improvements in room maintenance and staff responsiveness are required.`,
  ];
  return `${pick(openings, salt)} ${seoFallback}${customTrimmed} ${pick(closings, salt + 7)}`.replace(/\s+/g, ' ').trim();
}

// =================== HINGLISH SEO + MCQ REVIEW ENGINE ===================
const HINGLISH_OPTION_PHRASES: Record<string, string[]> = {
  'Comfortable Bed': ['comfortable bed aur restful neend', 'bohot aaramdayak beds'],
  'Clean & Fresh': ['clean aur fresh rooms', 'saaf-suthre aur fresh kamre'],
  'Spacious Room': ['spacious aur airy rooms', 'bade aur khule rooms'],
  'Well Maintained': ['well-maintained modern interiors', 'properly maintained room facilities'],
  'Great AC / Hot Water': ['accha AC aur 24/7 hot water', 'badiya cooling aur garam paani ki suvidha'],
  'Average Comfort': ['theek-thaak room comfort'],
  'Needs Improvement': ['room upkeep me improvement ki zaroorat'],

  'Delicious Food': ['delicious aur fresh khana', 'tasty ghar-jaisa dining'],
  'Fresh Breakfast': ['subah ka fresh aur tasty breakfast', 'garam aur fresh nashta'],
  'Hygienic Dining': ['hygienic dining aur saaf kitchen', 'safai ke sath bana khana'],
  'Prompt Kitchen Service': ['fast kitchen service', 'time pe room service aur food delivery'],
  'Decent Taste': ['theek-thaak khane ka taste'],
  'Needs More Variety': ['food menu me thodi aur variety ki kami'],

  'Very Helpful': ['bohot helpful aur supportive staff', 'madadgar hotel team'],
  'Polite & Courteous': ['polite aur respectful staff behaviour', 'vinamra aur courteous team'],
  'Friendly & Welcoming': ['friendly aur welcoming nature', 'muskurata hua staff'],
  'Quick Response Time': ['har request par quick response', 'tez aur attentive service'],
  'Standard Service': ['normal front-desk service'],
  'Slow Service': ['thodi slow service speed'],

  'Spotless & Hygienic': ['ekdum spotless cleanliness aur hygiene', 'behtareen safai'],
  'Clean Linens & Towels': ['saaf bedsheets aur fresh towels', 'clean linens'],
  'Sparkling Bathrooms': ['bilkul saaf aur hygienic washrooms', 'chamakte hue bathrooms'],
  'Moderately Clean': ['average safai'],
  'Requires Attention': ['dusting aur safai par aur dhyan dene ki zaroorat'],

  'Easy Highway / Road Access': ['Ashapur Road NH-29 se easy connectivity', 'smooth highway road access'],
  'Peaceful Environment': ['Varanasi me shant aur peaceful environment', 'bilkul sukoon bhara mahol'],
  'Convenient Cabs / Autos': ['Kashi aur Sarnath ke liye aasani se cabs/autos', 'convenient transport access'],
  'Ample Safe Parking': ['safe aur spacious car parking', 'surakshit parking suvidha'],
  'A Bit Far from Ghats': ['ghats se thodi doori'],
  'Ashapur Traffic at Peaks': ['peak hours me Ashapur road ka traffic'],

  'Felt Like Home': ['bilkul ghar jaisa warm feel', 'apnapan bhara hospitality'],
  'Warm Check-in Welcome': ['smooth aur warm check-in welcome', 'achha swagat'],
  'Attentive Management': ['attentive hotel management', 'caring management team'],
  'Family Friendly & Safe': ['family ke liye safe aur secure hotel', 'family-friendly environment'],
  'Basic Hospitality': ['basic hospitality'],

  'Will Highly Recommend': ['sabko zaroor recommend karenge'],
  'Great Value for Money': ['Varanasi me best value-for-money stay', 'paisa vasool hotel'],
  'Memorable Varanasi Trip': ['ekdum memorable Varanasi trip', 'yaadgar Kashi yatra'],
  'Will Visit Again': ['agli baar phir yahin rukenge'],
  'Satisfactory Overall': ['overall satisfactory experience'],
  'Scope for Improvement': ['overall service me improvement ka scope'],
};

function generateHinglishSEOReview(
  hotelName: string,
  rating: StarRatingValue,
  categories: AIReviewPromptInput['categories'],
  customComment: string | undefined,
  salt: number
): string {
  const customTrimmed = customComment?.trim() ? ` ${customComment.trim()}` : '';
  const pos: string[] = [];
  const neg: string[] = [];

  Object.entries(categories).forEach(([, selected]) => {
    if (!Array.isArray(selected)) return;
    selected.forEach((label) => {
      if (label === 'Not Applicable') return;
      const pool = HINGLISH_OPTION_PHRASES[label];
      const phrase = pool ? pick(pool, salt) : label;
      if (
        ['Average Comfort', 'Needs Improvement', 'Decent Taste', 'Needs More Variety', 'Standard Service', 'Slow Service', 'Moderately Clean', 'Requires Attention', 'A Bit Far from Ghats', 'Ashapur Traffic at Peaks', 'Basic Hospitality', 'Satisfactory Overall', 'Scope for Improvement'].includes(label)
      ) {
        neg.push(phrase);
      } else {
        pos.push(phrase);
      }
    });
  });

  const sPos = shuffle(pos);
  const posLine = sPos.length > 0 ? `Khaas karke ${sPos.slice(0, 4).join(', ')} bohot pasand aaya.` : '';
  const negLine = neg.length > 0 ? `Halanki ${shuffle(neg).slice(0, 2).join(' aur ')} pe thoda dhyan diya ja sakta hai.` : '';
  const detailLine = [posLine, negLine].filter(Boolean).join(' ');

  if (rating === 5) {
    const openings = [
      `${hotelName} (Ashapur Road, Varanasi) me hamara stay bohot hi shandaar raha!`,
      `Varanasi trip pe ${hotelName} choose kiya aur experience lajawab raha.`,
      `5 stars for ${hotelName}! Kashi me family ke sath rukne ke liye best hotel hai.`,
      `Tilmapur, Varanasi me ${hotelName} ka peaceful aur comfortable stay dil jeet gaya.`,
      `Agar aap Varanasi me clean aur family-friendly hotel dhoondh rahe hain toh ${hotelName} best hai.`,
    ];
    const closings = [
      `Kashi Vishwanath aur Sarnath ghoomne aane walo ko definitely recommend karenge!`,
      `Agli baar Varanasi aayenge toh phir yahin rukenge. Value for money property!`,
      `Poori ${hotelName} team ko itni acchi hospitality ke liye dil se thank you!`,
      `Cleanliness, comfort aur service sab kuch 5-star level ka tha!`,
    ];
    return `${pick(openings, salt)} ${detailLine || 'Rooms bilkul saaf the aur staff ka nature bohot supportive tha.'}${customTrimmed} ${pick(closings, salt + 3)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 4) {
    const openings = [
      `${hotelName}, Varanasi me hamara stay kaafi accha aur comfortable raha.`,
      `Ashapur Road pe ${hotelName} ek bohot hi reliable aur decent hotel laga.`,
      `Bohot accha experience raha ${hotelName} ke sath Kashi visit par.`,
    ];
    const closings = [
      `Varanasi me family stay ke liye value-for-money aur safe option hai.`,
      `Acchi hospitality ke liye shukriya, zaroor recommend karenge.`,
    ];
    return `${pick(openings, salt)} ${detailLine || 'Rooms neat the aur environment peaceful tha.'}${customTrimmed} ${pick(closings, salt + 3)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 3) {
    return `${hotelName}, Varanasi me overall average experience raha. ${detailLine || 'Basic facilities theek thi.'}${customTrimmed} Short stay ke liye decent option hai, par service aur better ho sakti hai.`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 2) {
    return `${hotelName} me hamara experience expectations ke mutabik nahi raha. ${detailLine || 'Service aur room upkeep me kami lagi.'}${customTrimmed} Management ko guest comfort improve karne par dhyan dena chahiye.`.replace(/\s+/g, ' ').trim();
  }

  return `${hotelName} me stay bohot disappointing raha. ${detailLine || 'Cleanliness aur service quality bilkul proper nahi thi.'}${customTrimmed} Hotel management ko turant dhyan dena chahiye.`.replace(/\s+/g, ' ').trim();
}

// =================== HINDI SEO + MCQ REVIEW ENGINE ===================
const HINDI_OPTION_PHRASES: Record<string, string[]> = {
  'Comfortable Bed': ['आरामदायक बिस्तर और सुकून भरी नींद', 'बेहद आरामदायक कमरे और बिस्तर'],
  'Clean & Fresh': ['साफ-सुथरे और ताजगी भरे कमरे', 'स्वच्छ एवं व्यवस्थित कक्ष'],
  'Spacious Room': ['विशाल और हवादार कमरे', 'परिवार के लिए पर्याप्त बड़े कमरे'],
  'Well Maintained': ['अच्छी तरह से रखरखाव किए गए कमरे', 'आधुनिक और सुव्यवस्थित सुविधाएं'],
  'Great AC / Hot Water': ['बेहतरीन एसी और 24 घंटे गर्म पानी की सुविधा'],
  'Average Comfort': ['सामान्य स्तर का कमरा'],
  'Needs Improvement': ['कमरों के रखरखाव में सुधार की आवश्यकता'],

  'Delicious Food': ['स्वादिष्ट और ताजा भोजन', 'बेहतरीन और घर जैसा खाना'],
  'Fresh Breakfast': ['सुबह का ताजा और पौष्टिक नाश्ता'],
  'Hygienic Dining': ['स्वच्छ रसोई और हाइजीनिक डाइनिंग व्यवस्था'],
  'Prompt Kitchen Service': ['त्वरित किचन और रूम सर्विस'],
  'Decent Taste': ['सामान्य स्वाद वाला भोजन'],
  'Needs More Variety': ['खाने के विकल्पों में और विविधता की जरूरत'],

  'Very Helpful': ['अत्यंत सहयोगी और मददगार स्टाफ'],
  'Polite & Courteous': ['विनम्र और सम्मानजनक कर्मचारी व्यवहार'],
  'Friendly & Welcoming': ['मित्रवत और आत्मीय स्वागत'],
  'Quick Response Time': ['हर आवश्यकता पर त्वरित सेवा'],
  'Standard Service': ['सामान्य सेवा'],
  'Slow Service': ['धीमी सेवा गति'],

  'Spotless & Hygienic': ['उत्कृष्ट स्वच्छता और साफ-सफाई'],
  'Clean Linens & Towels': ['साफ चादरें और ताजे तौलिए'],
  'Sparkling Bathrooms': ['चमकते और स्वच्छ बाथरूम'],
  'Moderately Clean': ['सामान्य साफ-सफाई'],
  'Requires Attention': ['सफाई पर विशेष ध्यान देने की जरूरत'],

  'Easy Highway / Road Access': ['आशापुर रोड और हाईवे से सुगम आवागमन'],
  'Peaceful Environment': ['काशी में शांत और आध्यात्मिक वातावरण'],
  'Convenient Cabs / Autos': ['काशी विश्वनाथ और सारनाथ के लिए आसान वाहन सुविधा'],
  'Ample Safe Parking': ['सुरक्षित और पर्याप्त पार्किंग सुविधा'],
  'A Bit Far from Ghats': ['घाटों से थोड़ी दूरी'],
  'Ashapur Traffic at Peaks': ['पीक समय में आशापुर रोड पर ट्रैफिक'],

  'Felt Like Home': ['घर जैसा अपनापन और आतिथ्य सत्कार'],
  'Warm Check-in Welcome': ['सुखद चेक-इन और आत्मीय स्वागत'],
  'Attentive Management': ['सतर्क और देखभाल करने वाला प्रबंधन'],
  'Family Friendly & Safe': ['परिवार के लिए पूर्णतः सुरक्षित और अनुकूल वातावरण'],
  'Basic Hospitality': ['सामान्य आतिथ्य'],

  'Will Highly Recommend': ['सभी यात्रियों को पूर्ण अनुशंसा'],
  'Great Value for Money': ['वाराणसी में पैसे के हिसाब से सर्वोत्तम होटल'],
  'Memorable Varanasi Trip': ['एक यादगार काशी यात्रा'],
  'Will Visit Again': ['अगली यात्रा पर भी यहीं ठहरने का निश्चय'],
  'Satisfactory Overall': ['संतोषजनक अनुभव'],
  'Scope for Improvement': ['समग्र सुधार की गुंजाइश'],
};

function generateHindiSEOReview(
  hotelName: string,
  rating: StarRatingValue,
  categories: AIReviewPromptInput['categories'],
  customComment: string | undefined,
  salt: number
): string {
  const customTrimmed = customComment?.trim() ? ` ${customComment.trim()}` : '';
  const pos: string[] = [];
  const neg: string[] = [];

  Object.entries(categories).forEach(([, selected]) => {
    if (!Array.isArray(selected)) return;
    selected.forEach((label) => {
      if (label === 'Not Applicable') return;
      const pool = HINDI_OPTION_PHRASES[label];
      const phrase = pool ? pick(pool, salt) : label;
      if (
        ['Average Comfort', 'Needs Improvement', 'Decent Taste', 'Needs More Variety', 'Standard Service', 'Slow Service', 'Moderately Clean', 'Requires Attention', 'A Bit Far from Ghats', 'Ashapur Traffic at Peaks', 'Basic Hospitality', 'Satisfactory Overall', 'Scope for Improvement'].includes(label)
      ) {
        neg.push(phrase);
      } else {
        pos.push(phrase);
      }
    });
  });

  const sPos = shuffle(pos);
  const posLine = sPos.length > 0 ? `विशेष रूप से ${sPos.slice(0, 4).join(', ')} ने हमें बेहद प्रभावित किया।` : '';
  const negLine = neg.length > 0 ? `हालांकि ${shuffle(neg).slice(0, 2).join(' और ')} में थोड़ा सुधार किया जा सकता है।` : '';
  const detailLine = [posLine, negLine].filter(Boolean).join(' ');

  if (rating === 5) {
    const openings = [
      `वाराणसी के आशापुर रोड स्थित ${hotelName} में हमारा प्रवास अत्यंत सुखद और यादगार रहा।`,
      `काशी यात्रा के दौरान ${hotelName} में ठहरने का अनुभव अद्भुत रहा।`,
      `परिवार के साथ वाराणसी में ठहरने के लिए ${hotelName} एक सर्वोत्तम और सुरक्षित होटल है।`,
      `तिलमापुर, वाराणसी में ${hotelName} का शांत वातावरण और आतिथ्य सत्कार सराहनीय है।`,
    ];
    const closings = [
      `काशी विश्वनाथ और सारनाथ आने वाले सभी श्रद्धालुओं व पर्यटकों को हम इसकी पूरी अनुशंसा करते हैं।`,
      `अगली वाराणसी यात्रा पर भी हम निश्चित रूप से यहीं ठहरेंगे। पूर्ण 5 स्टार!`,
      `संपूर्ण ${hotelName} टीम को इस उत्कृष्ट सेवा के लिए हार्दिक धन्यवाद।`,
    ];
    return `${pick(openings, salt)} ${detailLine || 'कमरे साफ-सुथरे और आरामदायक थे तथा कर्मचारियों का व्यवहार अत्यंत विनम्र था।'}${customTrimmed} ${pick(closings, salt + 3)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 4) {
    const openings = [
      `वाराणसी स्थित ${hotelName} में हमारा अनुभव बहुत अच्छा और संतोषजनक रहा।`,
      `आशापुर रोड पर ${hotelName} एक विश्वसनीय और आरामदायक होटल है।`,
    ];
    const closings = [
      `काशी आने वाले परिवारों और पर्यटकों के लिए एक उत्तम विकल्प।`,
      `अच्छे आतिथ्य के लिए धन्यवाद।`,
    ];
    return `${pick(openings, salt)} ${detailLine || 'कमरे सुव्यवस्थित थे और कर्मचारी सहयोगी थे।'}${customTrimmed} ${pick(closings, salt + 3)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 3) {
    return `${hotelName}, वाराणसी में प्रवास सामान्य रहा। ${detailLine || 'बुनियादी सुविधाएं ठीक थीं।'}${customTrimmed} संक्षिप्त ठहराव के लिए उचित है, पर सेवा में और सुधार हो सकता है।`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 2) {
    return `${hotelName} में हमारा अनुभव उम्मीद के अनुरूप नहीं रहा। ${detailLine || 'कमरों के रखरखाव और सेवा में कमी महसूस हुई।'}${customTrimmed} प्रबंधन को अतिथि सुविधाओं पर विशेष ध्यान देने की जरूरत है।`.replace(/\s+/g, ' ').trim();
  }

  return `${hotelName} में अनुभव अत्यंत असंतोषजनक रहा। ${detailLine || 'सफाई और सेवा गुणवत्ता में भारी कमी दिखी।'}${customTrimmed} तत्काल सुधार की आवश्यकता है।`.replace(/\s+/g, ' ').trim();
}

function joinList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}
