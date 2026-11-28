import { GoogleGenAI } from 'npm:@google/genai';
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface GenerateReviewRequest {
  hotelName?: string;
  rating: number;
  categories?: Record<string, string[]>;
  customComment?: string;
  language?: 'en' | 'hi' | 'hinglish';
  tone?: string;
  length?: string;
  variationSeed?: number;
  supabaseHotelId?: string | null;
}

async function computeSha256(text: string): Promise<string> {
  const normalized = text.toLowerCase().replace(/\s+/g, ' ').trim();
  const data = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY')?.trim();
    if (!geminiApiKey) {
      return new Response(
        JSON.stringify({ error: 'GEMINI_API_KEY secret is not configured in Supabase Edge Function.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: GenerateReviewRequest = await req.json();
    const hotelName = body.hotelName || 'Kashi Anupam Hotel';
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const language = body.language || 'en';
    const categories = body.categories || {};
    const customComment = body.customComment?.trim() || '';
    const hotelId = body.supabaseHotelId || null;

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey =
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const sb = supabaseUrl && serviceRoleKey ? createClient(supabaseUrl, serviceRoleKey) : null;

    // Fetch recent reviews to prevent repetitive openings or phrasing
    let recentOpenings: string[] = [];
    if (sb && hotelId) {
      const { data: recentRows } = await sb
        .from('generated_reviews')
        .select('review_text')
        .eq('hotel_id', hotelId)
        .order('created_at', { ascending: false })
        .limit(12);

      if (recentRows) {
        recentOpenings = recentRows.map((r) => String(r.review_text).slice(0, 120));
      }
    }

    const selectedSummary = Object.entries(categories)
      .filter(([, vals]) => Array.isArray(vals) && vals.length > 0)
      .map(([cat, vals]) => `- ${cat}: ${vals.join(', ')}`)
      .join('\n');

    const languageInstruction =
      language === 'hi'
        ? 'Write the entire review in natural, polite Hindi (Devanagari script).'
        : language === 'hinglish'
        ? 'Write the review in natural Indian Hinglish (conversational Romanized Hindi + English, just like Indian travelers write on Google).'
        : 'Write the review in natural, warm, human-sounding English.';

    const systemInstruction = `You are a genuine hotel guest writing an authentic Google review for ${hotelName} (located at NH-29, Tilmapur, Ashapur Road, Varanasi, Uttar Pradesh).

STRICT RULES:
1. Reflect the exact star rating (${rating}/5) honestly. Never turn low ratings (1-3 stars) or negative selections into fake praise.
2. Only mention aspects the guest actually selected below or wrote in their custom note. NEVER invent facilities or experiences not mentioned.
3. Naturally weave local Varanasi hospitality SEO keywords (e.g., Kashi Anupam Hotel, Varanasi, Ashapur Road, Tilmapur, clean rooms, hygienic dining, family-friendly stay in Varanasi, Sarnath / Kashi access) ONLY where they fit the guest's actual selections and rating.
4. ${languageInstruction}
5. Length: 50 to 90 words. Sound completely human — no hashtags, no bullet points, no markdown, no robotic clichés.
6. UNIQUENESS: Use a fresh opening sentence, unique transitions, and varied vocabulary. Do NOT reuse any phrasing from the recent reviews list.`;

    const ai = new GoogleGenAI({ apiKey: geminiApiKey });
    let finalReview = '';

    for (let attempt = 0; attempt < 3; attempt++) {
      const nonce = `${crypto.randomUUID()}-${attempt}-${body.variationSeed ?? 0}`;
      const userPrompt = `Guest Rating: ${rating} out of 5 stars
Selected Experience Categories:
${selectedSummary || '- Overall stay experience'}
${customComment ? `Guest Custom Note: "${customComment}"` : 'Guest Custom Note: (none)'}
${recentOpenings.length > 0 ? `\nRecent reviews to AVOID repeating:\n${recentOpenings.map((t, i) => `${i + 1}. ${t}`).join('\n')}` : ''}
Unique Request ID: ${nonce}

Write one fresh, natural Google review now:`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: userPrompt,
        config: {
          systemInstruction,
          temperature: 1.0,
          topP: 0.95,
        },
      });

      const candidate = (response.text || '').trim().replace(/^["']|["']$/g, '');
      if (!candidate) continue;

      if (sb && hotelId) {
        const hash = await computeSha256(candidate);
        const { count } = await sb
          .from('generated_reviews')
          .select('id', { count: 'exact', head: true })
          .eq('hotel_id', hotelId)
          .eq('review_hash', hash);

        if ((count ?? 0) > 0) {
          recentOpenings.unshift(candidate.slice(0, 120));
          continue;
        }
      }

      finalReview = candidate;
      break;
    }

    if (!finalReview) {
      return new Response(
        JSON.stringify({ error: 'Could not generate a unique review.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ review: finalReview, source: 'gemini-edge-function' }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected Edge Function error';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
