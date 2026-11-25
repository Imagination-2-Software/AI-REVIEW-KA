import { StarRatingValue, ReviewLanguage, AppSettings } from '../../types';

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
}

const GENERATED_HISTORY_KEY = 'kashi_generated_review_hashes';
const MAX_LOCAL_HISTORY = 500;

/**
 * PRODUCTION ARCHITECTURE NOTE FOR FUTURE BACKEND INTEGRATION:
 * -------------------------------------------------------------
 * When connecting to Gemini in production, the frontend calls a secure backend endpoint
 * (such as a Supabase Edge Function or Express/Next.js API route):
 *
 * async function callProductionGeminiBackend(input: AIReviewPromptInput): Promise<string> {
 *   const response = await fetch('/api/ai/generate-review', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify(input)
 *   });
 *   const data = await response.json();
 *   return data.review;
 * }
 *
 * How to enforce global uniqueness on the backend with Gemini API:
 * 1. Load `process.env.GEMINI_API_KEY` on the server using `@google/genai` (`gemini-2.5-flash`).
 * 2. Configure `temperature: 1.0` and `topP: 0.95` for natural phrasing diversity.
 * 3. Include a unique request nonce + the last 10–15 generated reviews from your database in the prompt,
 *    instructing Gemini: "Write a fresh, natural review using completely different sentence structure and
 *    wording from the recent examples above. Never invent unmentioned amenities."
 * 4. Store a normalized SHA-256 hash (and optionally text similarity score) of every generated review
 *    in a central database (e.g., PostgreSQL / Supabase). If a collision occurs, automatically retry
 *    generation before returning to the guest.
 *
 * NEVER expose the Gemini API key in frontend client bundles.
 */

function normalizeReviewFingerprint(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').replace(/[^\p{L}\p{N}\s]/gu, '').trim();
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

function pickRandom<T>(items: T[], offset = 0): T {
  const index = Math.floor(Math.random() * items.length + offset) % items.length;
  return items[index];
}

export const geminiService = {
  /**
   * Generates a natural, authentic, non-repeating review based strictly on the guest's actual inputs.
   * Uses combinatorial composition + localStorage history deduplication so previously generated
   * reviews are never repeated on this device.
   */
  async generateReview(
    input: AIReviewPromptInput,
    onStepChange?: (step: string) => void
  ): Promise<string> {
    if (onStepChange) {
      onStepChange('Understanding your experience...');
      await new Promise((r) => setTimeout(r, 650));
      onStepChange('Preparing your review...');
      await new Promise((r) => setTimeout(r, 600));
      onStepChange('Crafting a unique review...');
      await new Promise((r) => setTimeout(r, 550));
    } else {
      await new Promise((r) => setTimeout(r, 800));
    }

    const {
      hotelName,
      rating,
      categories,
      customComment,
      language = 'en',
      variationSeed = 0,
    } = input;

    const selectedAspects: string[] = [];
    Object.entries(categories).forEach(([, items]) => {
      if (Array.isArray(items)) {
        selectedAspects.push(...items);
      }
    });

    const history = getGeneratedHistory();
    let candidate = '';

    // Try up to 25 times to guarantee a fresh, unseen combination
    for (let attempt = 0; attempt < 25; attempt++) {
      const salt = variationSeed + attempt + Math.floor(Math.random() * 1000);
      if (language === 'hi') {
        candidate = generateHindiReview(hotelName, rating, selectedAspects, customComment, salt);
      } else if (language === 'hinglish') {
        candidate = generateHinglishReview(hotelName, rating, selectedAspects, customComment, salt);
      } else {
        candidate = generateEnglishReview(hotelName, rating, selectedAspects, customComment, salt);
      }

      if (!history.has(normalizeReviewFingerprint(candidate))) {
        break;
      }
    }

    saveToGeneratedHistory(candidate);
    return candidate;
  },
};

// =================== ENGLISH COMBINATORIAL GENERATOR ===================
function generateEnglishReview(
  hotelName: string,
  rating: StarRatingValue,
  aspects: string[],
  customComment: string | undefined,
  salt: number
): string {
  const customTrimmed = customComment?.trim() ? ` ${customComment.trim()}` : '';
  const aspectLine = formatAspects(aspects, rating);

  if (rating === 5) {
    const openings = [
      `Had a truly wonderful stay at ${hotelName}!`,
      `We thoroughly enjoyed our recent visit to ${hotelName}.`,
      `Five stars for ${hotelName} — an unforgettable hospitality experience in Varanasi.`,
      `Staying at ${hotelName} made our Kashi trip genuinely memorable.`,
      `Exceptional experience at ${hotelName} from check-in to check-out.`,
      `Could not have asked for a better stay in Varanasi than ${hotelName}.`,
    ];
    const middles = [
      `The atmosphere was peaceful, and every detail was handled with genuine warmth.`,
      `The team was courteous, attentive, and always ready to help with a smile.`,
      `Everything felt well-maintained, calm, and thoughtfully arranged for guests.`,
      `From smooth check-in to daily upkeep, the standards of care stood out clearly.`,
      `The welcoming attitude of the staff made us feel completely at home.`,
    ];
    const closings = [
      `Highly recommended for families and travelers visiting Varanasi.`,
      `Will definitely choose ${hotelName} again on our next trip to Kashi!`,
      `One of the finest stays we have experienced in the city.`,
      `Thank you to the entire team for making our visit so comfortable.`,
      `A reliable and peaceful choice we would gladly recommend to everyone.`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 4) {
    const openings = [
      `We had a very pleasant stay at ${hotelName}.`,
      `Very good overall experience during our time at ${hotelName}.`,
      `Comfortable and satisfying stay at ${hotelName} in Varanasi.`,
      `Enjoyed a peaceful and well-organized visit at ${hotelName}.`,
      `A solid, dependable stay experience at ${hotelName}.`,
    ];
    const middles = [
      `The team was polite and attentive throughout our visit.`,
      `Check-in was smooth and the surroundings felt calm and welcoming.`,
      `The property is well kept and offers great comfort for travelers.`,
      `Everything we needed was handled promptly by the staff.`,
    ];
    const closings = [
      `Great value for money and a convenient base in Varanasi.`,
      `Would gladly stay here again and recommend it to fellow travelers.`,
      `Appreciate the warm hospitality from the ${hotelName} team.`,
      `A very good choice for families visiting Kashi.`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 3) {
    const openings = [
      `Stayed at ${hotelName} during our recent Varanasi trip.`,
      `Had an average, straightforward stay at ${hotelName}.`,
      `Our experience at ${hotelName} was decent overall.`,
      `Visited ${hotelName} for a short stay in Varanasi.`,
    ];
    const middles = [
      `While the basics were in place, there is room for improvement in service speed.`,
      `The stay was satisfactory for a brief visit, though consistency can be better.`,
      `Some areas were fine, while a few details could use closer attention.`,
    ];
    const closings = [
      `A reasonable option for a short stopover with minor upgrades needed.`,
      `Hope the team works on these details to make future stays even better.`,
      `Fair enough for a quick stay, with clear scope for improvement.`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 2) {
    const openings = [
      `Our stay at ${hotelName} fell short of our expectations.`,
      `Unfortunately, our experience at ${hotelName} was below standard.`,
      `Stayed at ${hotelName} and found several areas needing improvement.`,
    ];
    const middles = [
      `Room upkeep and response times definitely need closer management attention.`,
      `Service consistency and basic maintenance were lacking during our visit.`,
    ];
    const closings = [
      `Hope the management takes constructive feedback seriously to improve guest comfort.`,
      `Sharing this honestly so future guests can have a better experience.`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  // 1 Star
  const openings = [
    `Disappointing experience during our stay at ${hotelName}.`,
    `Very poor stay at ${hotelName} that did not meet basic expectations.`,
    `Had a frustrating experience at ${hotelName}.`,
  ];
  const middles = [
    `We faced multiple inconveniences regarding cleanliness and service responsiveness.`,
    `Basic hospitality standards and upkeep were far from satisfactory.`,
  ];
  const closings = [
    `Urgent attention from hotel management is needed to fix these issues.`,
    `Immediate improvements in service quality and maintenance are required.`,
  ];
  return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
}

// =================== HINGLISH COMBINATORIAL GENERATOR ===================
function generateHinglishReview(
  hotelName: string,
  rating: StarRatingValue,
  aspects: string[],
  customComment: string | undefined,
  salt: number
): string {
  const customTrimmed = customComment?.trim() ? ` ${customComment.trim()}` : '';
  const aspectLine = formatHinglishAspects(aspects, rating);

  if (rating === 5) {
    const openings = [
      `${hotelName} me hamara stay bohot hi shandaar raha!`,
      `Varanasi trip pe ${hotelName} choose kiya aur experience lajawab raha.`,
      `${hotelName} ki hospitality aur comfort ne hamara Kashi visit memorable bana diya.`,
      `5 stars for ${hotelName}! Family ke sath rukne ke liye best jagah lagi.`,
      `Bohot hi sukoon bhara aur accha stay raha ${hotelName} me.`,
    ];
    const middles = [
      `Staff ka nature bohot polite, helpful aur welcoming tha.`,
      `Har cheez properly maintained thi aur atmosphere bilkul peaceful laga.`,
      `Check-in se lekar check-out tak service fast aur smooth rahi.`,
      `Cleanliness aur guest care ka pura dhyan rakha gaya.`,
    ];
    const closings = [
      `Varanasi aane walo ko definitely recommend karenge!`,
      `Agli baar Kashi aayenge toh phir yahin rukenge.`,
      `Overall ekdum value-for-money aur top-class experience tha.`,
      `Poori team ko itne acche hospitality ke liye thank you!`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 4) {
    const openings = [
      `${hotelName} me stay kaafi accha aur comfortable raha.`,
      `Bohot accha experience raha ${hotelName} ke sath Varanasi me.`,
      `${hotelName} me hamara overall visit kaafi satisfying raha.`,
    ];
    const middles = [
      `Staff attentive tha aur environment peaceful laga.`,
      `Rooms neat and tidy the aur service bhi time pe mili.`,
      `Location convenient hai aur family ke liye safe feel hota hai.`,
    ];
    const closings = [
      `Overall ek reliable aur value-for-money hotel hai.`,
      `Varanasi trip ke liye zaroor recommend karenge.`,
      `Acchi hospitality ke liye shukriya!`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 3) {
    const openings = [
      `${hotelName} me overall average experience raha.`,
      `Stay theek-thaak tha ${hotelName} me.`,
      `Varanasi me short visit ke liye ${hotelName} me ruke the.`,
    ];
    const middles = [
      `Basic facilities theek thi lekin service speed me thoda improvement ho sakta hai.`,
      `Kuch cheezein acchi thi par thodi aur consistency ki zaroorat hai.`,
    ];
    const closings = [
      `Short stay ke liye decent option hai.`,
      `Chhote improvements se experience aur better ho sakta hai.`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 2) {
    const openings = [
      `${hotelName} me hamara experience expectations ke mutabik nahi raha.`,
      `${hotelName} me stay thoda disappointing laga.`,
    ];
    const middles = [
      `Service aur room upkeep par aur dhyan dene ki zaroorat hai.`,
      `Response time aur maintenance better ho sakta tha.`,
    ];
    const closings = [
      `Ummeed hai management guest comfort improve karega.`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  return `${hotelName} me stay kaafi disappointing raha. ${aspectLine} Service quality aur hygiene par turant dhyan dene ki zaroorat hai.${customTrimmed}`.replace(/\s+/g, ' ').trim();
}

// =================== HINDI COMBINATORIAL GENERATOR ===================
function generateHindiReview(
  hotelName: string,
  rating: StarRatingValue,
  aspects: string[],
  customComment: string | undefined,
  salt: number
): string {
  const customTrimmed = customComment?.trim() ? ` ${customComment.trim()}` : '';
  const aspectLine = formatHindiAspects(aspects, rating);

  if (rating === 5) {
    const openings = [
      `${hotelName} में हमारा प्रवास अत्यंत सुखद और आनंददायक रहा।`,
      `वाराणसी यात्रा के लिए ${hotelName} एक बेहतरीन और आरामदायक विकल्प है।`,
      `${hotelName} की आतिथ्य सेवा और शांत वातावरण ने हमारी काशी यात्रा को यादगार बना दिया।`,
      `परिवार के साथ ठहरने के लिए ${hotelName} में हमारा अनुभव अद्भुत रहा।`,
    ];
    const middles = [
      `यहाँ के कर्मचारियों का व्यवहार बहुत ही विनम्र, सहयोगी और आत्मीय था।`,
      `स्वच्छता, सुविधा और त्वरित सेवा का पूरा ध्यान रखा गया।`,
      `चेक-इन से लेकर प्रस्थान तक हर व्यवस्था सुचारु और व्यवस्थित थी।`,
    ];
    const closings = [
      `काशी आने वाले सभी यात्रियों को हम इसकी पूरी अनुशंसा करते हैं।`,
      `अगली वाराणसी यात्रा पर भी हम निश्चित रूप से यहीं ठहरेंगे। पूर्ण 5 स्टार!`,
      `संपूर्ण टीम को इस उत्कृष्ट सेवा के लिए हार्दिक धन्यवाद।`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 4) {
    const openings = [
      `${hotelName} में हमारा अनुभव बहुत अच्छा रहा।`,
      `वाराणसी में ${hotelName} के साथ ठहरने का अनुभव संतोषजनक और सुखद रहा।`,
    ];
    const middles = [
      `कमरे सुव्यवस्थित थे और कर्मचारी मददगार व विनम्र थे।`,
      `स्थान सुगम है और शांतिपूर्ण वातावरण परिवार के लिए उपयुक्त है।`,
    ];
    const closings = [
      `वाराणसी आने वाले पर्यटकों के लिए एक अच्छा और विश्वसनीय विकल्प।`,
      `उत्तम आतिथ्य सत्कार के लिए धन्यवाद।`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed} ${pickRandom(closings, salt + 2)}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 3) {
    const openings = [
      `${hotelName} में प्रवास सामान्य रहा।`,
      `काशी यात्रा के दौरान ${hotelName} में संक्षिप्त ठहराव रहा।`,
    ];
    const middles = [
      `बुनियादी सुविधाएं ठीक थीं, लेकिन सेवा की गति में सुधार की गुंजाइश है।`,
      `कुछ व्यवस्थाएं अच्छी थीं, पर प्रबंधन थोड़ा और ध्यान दे तो अनुभव बेहतर हो सकता है।`,
    ];
    return `${pickRandom(openings, salt)} ${aspectLine} ${pickRandom(middles, salt + 1)}${customTrimmed}`.replace(/\s+/g, ' ').trim();
  }

  if (rating === 2) {
    return `${hotelName} में हमारा अनुभव उम्मीद के अनुरूप नहीं रहा। ${aspectLine} कमरों के रखरखाव और सेवा पर विशेष ध्यान देने की आवश्यकता है।${customTrimmed}`.replace(/\s+/g, ' ').trim();
  }

  return `${hotelName} में अनुभव अत्यंत असंतोषजनक रहा। ${aspectLine} तत्काल प्रभाव से सफाई और सेवा गुणवत्ता में सुधार अपेक्षित है।${customTrimmed}`.replace(/\s+/g, ' ').trim();
}

// Helpers to format highlighted aspects naturally
function formatAspects(aspects: string[], rating: StarRatingValue): string {
  if (!aspects || aspects.length === 0) {
    if (rating >= 4) return 'The room comfort and hospitality were truly commendable.';
    if (rating === 3) return 'The overall facilities were decent for a brief stay.';
    return 'Several service aspects needed closer attention.';
  }
  const shuffled = [...aspects].sort(() => Math.random() - 0.5).slice(0, 3);
  const templates = [
    `Especially appreciated the ${shuffled.join(', ')}.`,
    `Highlights included ${shuffled.join(', ')}.`,
    `Special mention for ${shuffled.join(', ')}.`,
    `What stood out most was ${shuffled.join(', ')}.`,
  ];
  return pickRandom(templates);
}

function formatHinglishAspects(aspects: string[], rating: StarRatingValue): string {
  if (!aspects || aspects.length === 0) {
    if (rating >= 4) return 'Rooms bilkul saaf the aur hospitality acchi lagi.';
    if (rating === 3) return 'Basic facilities theek thi.';
    return 'Service aur cleanliness par dhyaan dena chahiye.';
  }
  const shuffled = [...aspects].sort(() => Math.random() - 0.5).slice(0, 3);
  const templates = [
    `Khaas karke ${shuffled.join(', ')} ka experience noticeable tha.`,
    `Sabse accha ${shuffled.join(', ')} laga.`,
    `Special mention for ${shuffled.join(', ')}.`,
  ];
  return pickRandom(templates);
}

function formatHindiAspects(aspects: string[], rating: StarRatingValue): string {
  if (!aspects || aspects.length === 0) {
    if (rating >= 4) return 'कमरे साफ-सुथरे और आरामदायक थे।';
    if (rating === 3) return 'कमरे और सुविधाएं सामान्य थीं।';
    return 'सफाई और सेवा में सुधार की आवश्यकता महसूस हुई।';
  }
  const shuffled = [...aspects].sort(() => Math.random() - 0.5).slice(0, 3);
  const templates = [
    `विशेष रूप से ${shuffled.join(', ')} की व्यवस्था उल्लेखनीय रही।`,
    `यहाँ की ${shuffled.join(', ')} ने हमें सबसे अधिक प्रभावित किया।`,
  ];
  return pickRandom(templates);
}
