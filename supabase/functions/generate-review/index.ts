import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface GenerateReviewRequest {
  hotelId?: string | null;
  supabaseHotelId?: string | null;
  feedbackId?: string | null;
  hotelName?: string;
  rating: unknown;
  categories?: unknown;
  customComment?: unknown;
  language?: unknown;
  tone?: unknown;
  length?: unknown;
  variationSeed?: unknown;
  regenerationCount?: unknown;
  qrSource?: unknown;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_LANGUAGES = new Set(['en', 'hi', 'hinglish']);
const MAX_CUSTOM_COMMENT_LENGTH = 500;
const MAX_RETRY_ATTEMPTS = 3;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;

// Per-isolate sliding window rate limiter (keyed by client IP)
const ipRequestLog = new Map<string, number[]>();

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const timestamps = (ipRequestLog.get(clientIp) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipRequestLog.set(clientIp, timestamps);
    return true;
  }
  timestamps.push(now);
  ipRequestLog.set(clientIp, timestamps);
  return false;
}

function jsonResponse(payload: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export function normalizeReviewText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function computeSha256(normalizedText: string): Promise<string> {
  const data = new TextEncoder().encode(normalizedText);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function validateCategories(raw: unknown): { valid: boolean; value: Record<string, string[]>; error?: string } {
  if (raw === undefined || raw === null) {
    return { valid: true, value: {} };
  }
  if (typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, value: {}, error: 'categories must be an object mapping category names to string arrays.' };
  }

  const cleaned: Record<string, string[]> = {};
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length > 20) {
    return { valid: false, value: {}, error: 'Too many experience categories provided.' };
  }

  for (const [key, val] of entries) {
    if (!Array.isArray(val)) {
      return { valid: false, value: {}, error: `Category "${key}" must be an array of strings.` };
    }
    if (val.length > 20) {
      return { valid: false, value: {}, error: `Category "${key}" has too many selections.` };
    }
    const items: string[] = [];
    for (const item of val) {
      if (typeof item !== 'string' || item.trim().length === 0 || item.length > 100) {
        return { valid: false, value: {}, error: `Category "${key}" contains an invalid option.` };
      }
      items.push(item.trim());
    }
    if (items.length > 0) {
      cleaned[key] = items;
    }
  }

  return { valid: true, value: cleaned };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ success: false, error: 'Method not allowed. Use POST.' }, 405);
  }

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip')?.trim() ||
    'unknown';

  if (isRateLimited(clientIp)) {
    return jsonResponse(
      { success: false, error: 'Too many review requests. Please wait a moment and try again.' },
      429
    );
  }

  let body: GenerateReviewRequest;
  try {
    body = await req.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ success: false, error: 'Invalid JSON request body.' }, 400);
    }
  } catch {
    return jsonResponse({ success: false, error: 'Malformed JSON request body.' }, 400);
  }

  // Strict input validation
  const rawHotelId = body.hotelId ?? body.supabaseHotelId;
  if (typeof rawHotelId !== 'string' || !UUID_REGEX.test(rawHotelId.trim())) {
    return jsonResponse({ success: false, error: 'A valid hotelId UUID is required.' }, 400);
  }
  const hotelId = rawHotelId.trim();

  if (
    typeof body.rating !== 'number' ||
    !Number.isInteger(body.rating) ||
    body.rating < 1 ||
    body.rating > 5
  ) {
    return jsonResponse({ success: false, error: 'rating must be an integer between 1 and 5.' }, 400);
  }
  const rating = body.rating;

  if (typeof body.language !== 'string' || !ALLOWED_LANGUAGES.has(body.language)) {
    return jsonResponse(
      { success: false, error: 'language must be one of: en, hi, hinglish.' },
      400
    );
  }
  const language = body.language as 'en' | 'hi' | 'hinglish';

  const catValidation = validateCategories(body.categories);
  if (!catValidation.valid) {
    return jsonResponse({ success: false, error: catValidation.error || 'Invalid categories.' }, 400);
  }
  const categories = catValidation.value;

  let customComment = '';
  if (body.customComment !== undefined && body.customComment !== null) {
    if (typeof body.customComment !== 'string') {
      return jsonResponse({ success: false, error: 'customComment must be a string.' }, 400);
    }
    customComment = body.customComment.trim();
    if (customComment.length > MAX_CUSTOM_COMMENT_LENGTH) {
      return jsonResponse(
        {
          success: false,
          error: `customComment must not exceed ${MAX_CUSTOM_COMMENT_LENGTH} characters.`,
        },
        400
      );
    }
  }

  let existingFeedbackId: string | null = null;
  if (body.feedbackId !== undefined && body.feedbackId !== null) {
    if (typeof body.feedbackId !== 'string' || !UUID_REGEX.test(body.feedbackId.trim())) {
      return jsonResponse({ success: false, error: 'feedbackId must be a valid UUID.' }, 400);
    }
    existingFeedbackId = body.feedbackId.trim();
  }

  const regenerationCount =
    typeof body.regenerationCount === 'number' &&
    Number.isInteger(body.regenerationCount) &&
    body.regenerationCount >= 0
      ? body.regenerationCount
      : typeof body.variationSeed === 'number' &&
        Number.isInteger(body.variationSeed) &&
        body.variationSeed >= 0
      ? body.variationSeed
      : 0;

  const geminiApiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim();
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim();

  if (!geminiApiKey || !supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { success: false, error: 'Server AI or database configuration is unavailable.' },
      503
    );
  }

  const sb = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    // 1. Validate hotel ownership / existence
    const { data: hotel, error: hotelError } = await sb
      .from('hotels')
      .select('id, name')
      .eq('id', hotelId)
      .maybeSingle();

    if (hotelError) {
      console.error('Hotel lookup error:', hotelError.code, hotelError.message);
      return jsonResponse({ success: false, error: 'Failed to verify hotel record.' }, 500);
    }
    if (!hotel) {
      return jsonResponse({ success: false, error: 'Hotel not found.' }, 404);
    }

    // 2. Resolve or insert guests_feedback (single owner of feedback persistence)
    let feedbackId = existingFeedbackId;
    if (feedbackId) {
      const { data: existingFeedback, error: fbCheckError } = await sb
        .from('guests_feedback')
        .select('id, hotel_id')
        .eq('id', feedbackId)
        .eq('hotel_id', hotelId)
        .maybeSingle();

      if (fbCheckError) {
        return jsonResponse({ success: false, error: 'Failed to verify feedback record.' }, 500);
      }
      if (!existingFeedback) {
        return jsonResponse(
          { success: false, error: 'Feedback record does not belong to this hotel.' },
          403
        );
      }
    } else {
      const guestCode = `GST-${Math.floor(1000 + Math.random() * 9000)}`;
      const qrSource =
        typeof body.qrSource === 'string' && body.qrSource.trim()
          ? body.qrSource.trim().slice(0, 80)
          : 'Hotel Official QR';

      const { data: insertedFeedback, error: fbInsertError } = await sb
        .from('guests_feedback')
        .insert({
          hotel_id: hotelId,
          guest_code: guestCode,
          rating,
          categories,
          custom_comment: customComment || null,
          language,
          qr_source: qrSource,
          copied_review: false,
          clicked_google_redirect: false,
        })
        .select('id')
        .single();

      if (fbInsertError || !insertedFeedback) {
        return jsonResponse({ success: false, error: 'Failed to save guest feedback.' }, 500);
      }
      feedbackId = insertedFeedback.id;

      // Record feedback_submitted event in qr_analytics
      await sb.from('qr_analytics').insert({
        hotel_id: hotelId,
        qr_code_key: 'hotel',
        event_type: 'feedback_submitted',
        source: qrSource,
        user_agent: req.headers.get('user-agent')?.slice(0, 255) || null,
      });
    }

    // 3. Fetch recent generated reviews to guide fresh phrasing
    const { data: recentRows } = await sb
      .from('generated_reviews')
      .select('generated_review')
      .eq('hotel_id', hotelId)
      .order('created_at', { ascending: false })
      .limit(12);

    const recentOpenings = (recentRows || []).map((r) =>
      String(r.generated_review).slice(0, 120)
    );

    const selectedSummary = Object.entries(categories)
      .filter(([, vals]) => vals.length > 0)
      .map(([cat, vals]) => `- ${cat}: ${vals.join(', ')}`)
      .join('\n');

    const languageInstruction =
      language === 'hi'
        ? 'Write the entire review in natural, polite Hindi (Devanagari script).'
        : language === 'hinglish'
        ? 'Write the review in natural Indian Hinglish (conversational Romanized Hindi + English, just like Indian travelers write on Google).'
        : 'Write the review in natural, warm, human-sounding English.';

    const systemInstruction = `You are a genuine hotel guest writing an authentic Google review for ${hotel.name} (located at NH-29, Tilmapur, Ashapur Road, Varanasi, Uttar Pradesh).

STRICT RULES:
1. Reflect the exact star rating (${rating}/5) honestly. Never turn low ratings (1-3 stars) or negative selections into fake praise.
2. Only mention aspects the guest actually selected below or wrote in their custom note. NEVER invent facilities or experiences not mentioned.
3. Naturally weave local Varanasi hospitality SEO keywords (e.g., Kashi Anupam Hotel, Varanasi, Ashapur Road, Tilmapur, clean rooms, hygienic dining, family-friendly stay in Varanasi, Sarnath / Kashi access) ONLY where they fit the guest's actual selections and rating.
4. ${languageInstruction}
5. Length: 50 to 90 words. Sound completely human — no hashtags, no bullet points, no markdown, no robotic clichés.
6. UNIQUENESS: Use a fresh opening sentence, unique transitions, and varied vocabulary. Do NOT reuse any phrasing from the recent reviews list.`;

    let savedReviewId = '';
    let finalReview = '';
    let usedModel = 'gemini-2.0-flash';
    const candidateModels = ['gemini-2.0-flash', 'gemini-3.5-flash', 'gemini-3.6-flash', 'gemini-3.8-flash'];

    // 4. Generate, normalize, hash, check duplicate, and persist (max 3 attempts)
    for (let attempt = 0; attempt < MAX_RETRY_ATTEMPTS; attempt++) {
      const nonce = `${crypto.randomUUID()}-${attempt}-${regenerationCount}`;
      const userPrompt = `Guest Rating: ${rating} out of 5 stars
Selected Experience Categories:
${selectedSummary || '- Overall stay experience'}
${customComment ? `Guest Custom Note: "${customComment}"` : 'Guest Custom Note: (none)'}
${
  recentOpenings.length > 0
    ? `\nRecent reviews to AVOID repeating:\n${recentOpenings.map((t, i) => `${i + 1}. ${t}`).join('\n')}`
    : ''
}
Unique Request ID: ${nonce}

Write one fresh, natural Google review now:`;

      let candidate = '';
      try {
        let lastErrStatus = 'HTTP_502';
        for (const modelName of candidateModels) {
          try {
            const geminiRes = await fetch(
              `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
              {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                signal: AbortSignal.timeout(10000),
                body: JSON.stringify({
                  system_instruction: { parts: [{ text: systemInstruction }] },
                  contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
                  generationConfig: {
                    temperature: 1.0,
                    topP: 0.95,
                  },
                }),
              }
            );

            if (geminiRes.status === 404 || geminiRes.status === 503 || geminiRes.status === 429) {
              const errBody = await geminiRes.json().catch(() => ({}));
              lastErrStatus = errBody?.error?.status || `HTTP_${geminiRes.status}`;
              console.warn('Gemini model fallback:', modelName, geminiRes.status, lastErrStatus);
              continue;
            }

            if (!geminiRes.ok) {
              const errBody = await geminiRes.json().catch(() => ({}));
              const errStatus = errBody?.error?.status || `HTTP_${geminiRes.status}`;
              console.error('Gemini API error:', modelName, geminiRes.status, errStatus);
              return jsonResponse(
                {
                  success: false,
                  error: 'AI review generation service is temporarily unavailable.',
                  reason: errStatus,
                },
                502
              );
            }

            const geminiJson = await geminiRes.json();
            const rawText =
              geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
            candidate = String(rawText).trim().replace(/^["']|["']$/g, '');
            usedModel = modelName;
            break;
          } catch (modelErr) {
            lastErrStatus = modelErr instanceof Error && modelErr.name === 'TimeoutError' ? 'TIMEOUT' : 'FETCH_ERROR';
            console.warn('Gemini model fetch exception:', modelName, lastErrStatus);
            continue;
          }
        }

        if (!candidate) {
          return jsonResponse(
            {
              success: false,
              error: 'AI review generation service is temporarily unavailable.',
              reason: lastErrStatus,
            },
            502
          );
        }
      } catch (err) {
        console.error('Gemini fetch error:', err instanceof Error ? err.message : 'unknown');
        return jsonResponse(
          { success: false, error: 'AI review generation service is temporarily unavailable.' },
          502
        );
      }

      if (!candidate) {
        continue;
      }

      const normalized = normalizeReviewText(candidate);
      const reviewHash = await computeSha256(normalized);

      const { count, error: dupCheckError } = await sb
        .from('generated_reviews')
        .select('id', { count: 'exact', head: true })
        .eq('hotel_id', hotelId)
        .eq('review_hash', reviewHash);

      if (dupCheckError) {
        return jsonResponse({ success: false, error: 'Database duplicate check failed.' }, 500);
      }

      if ((count ?? 0) > 0) {
        recentOpenings.unshift(candidate.slice(0, 120));
        continue;
      }

      const { data: insertedReview, error: insertError } = await sb
        .from('generated_reviews')
        .insert({
          hotel_id: hotelId,
          feedback_id: feedbackId,
          generated_review: candidate,
          normalized_review: normalized,
          review_hash: reviewHash,
          language,
          rating,
          generation_model: usedModel,
          generation_status: 'completed',
          regeneration_count: regenerationCount + attempt,
          google_redirected: false,
        })
        .select('id')
        .single();

      if (insertError) {
        // PostgreSQL 23505 = unique_violation on (hotel_id, review_hash)
        if (insertError.code === '23505') {
          recentOpenings.unshift(candidate.slice(0, 120));
          continue;
        }
        return jsonResponse({ success: false, error: 'Failed to persist generated review.' }, 500);
      }

      savedReviewId = insertedReview.id;
      finalReview = candidate;
      break;
    }

    if (!finalReview || !savedReviewId || !feedbackId) {
      return jsonResponse(
        {
          success: false,
          error: 'Unable to generate a unique review after maximum retry attempts.',
        },
        409
      );
    }

    return jsonResponse(
      {
        success: true,
        feedbackId,
        reviewId: savedReviewId,
        review: finalReview,
        language,
        source: 'gemini-edge-function',
      },
      200
    );
  } catch {
    return jsonResponse(
      { success: false, error: 'Unexpected server error while generating review.' },
      500
    );
  }
});
