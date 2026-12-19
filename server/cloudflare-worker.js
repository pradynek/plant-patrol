/**
 * Plant Patrol — Secure Gemini 2.5 Flash Proxy (Cloudflare Worker)
 * Keeps GEMINI_API_KEY strictly server-side as a private secret.
 * Never exposed to browsers, APKs, IPAs, or GitHub Pages static JS.
 */

function corsHeaders(origin, allowed) {
  const isAllowed = origin && allowed.includes(origin);
  return {
    'Access-Control-Allow-Origin': isAllowed ? origin : allowed[0] || '',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin'
  };
}

function extractJSON(raw) {
  const cleaned = String(raw || '').trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/, '');
  return JSON.parse(cleaned);
}

async function callGemini(apiKey, contents, temperature = 0.1) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      generationConfig: { responseMimeType: 'application/json', temperature }
    })
  });
  if (!res.ok) {
    throw new Error(`Upstream Gemini HTTP ${res.status}`);
  }
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty Gemini response');
  return extractJSON(text);
}

export default {
  async fetch(request, env) {
    const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
    const origin = request.headers.get('Origin') || '';
    const headers = { ...corsHeaders(origin, allowed), 'Content-Type': 'application/json' };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers });
    }
    if (origin && allowed.length && !allowed.includes(origin)) {
      return new Response(JSON.stringify({ error: 'Origin not allowed' }), { status: 403, headers });
    }
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });
    }
    if (!env.GEMINI_API_KEY) {
      return new Response(JSON.stringify({ error: 'Server missing GEMINI_API_KEY secret' }), { status: 500, headers });
    }

    const path = new URL(request.url).pathname;
    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), { status: 400, headers });
    }

    try {
      if (path === '/analyze-plant') {
        const { mimeType = 'image/jpeg', base64Data = '', fileName = '' } = body;
        if (!base64Data) {
          return new Response(JSON.stringify({ error: 'Missing base64Data' }), { status: 400, headers });
        }
        const prompt = `You are an expert botanical taxonomist for Plant Patrol.
Analyze the plant image accurately.
CRITICAL RULES:
1. DO NOT label normal flowers, houseplants, succulents, herbs/crops, or beneficial native wildflowers as weeds.
2. For safe/beneficial/native/ornamental plants: set dangerLevel="safe", dangerTitle="Safe / Beneficial Plant", threatScore=0, isWeed=false, isBeneficial=true, put concrete HOW TO NURTURE & CARE steps (sunlight, water, soil, pruning/propagation) in stopProtocol, and companion plants in nativeAlternatives.
3. Only set dangerLevel="invasive" for genuine high-risk invasive species, and put concrete HOW TO KILL / ERADICATE steps (cutting, root removal, bagging/disposal, monitoring) in stopProtocol.
4. Only set dangerLevel="toxic" for real contact-toxic/phototoxic/poisonous plants, and put PPE, safe removal, and disposal steps in stopProtocol.
${fileName ? `Filename hint: "${fileName}".` : ''}
Respond ONLY with valid JSON:
{
  "species": "Common Name",
  "scientific": "Latin binomial name",
  "speciesEpithet": "Second word of binomial",
  "genus": "Genus",
  "family": "Botanical Family",
  "order": "Botanical Order",
  "dangerLevel": "safe" | "invasive" | "toxic",
  "dangerTitle": "Safe / Beneficial Plant" | "Invasive — High Danger" | "Caution — Toxic Plant",
  "threatScore": number,
  "confidenceScore": number,
  "isWeed": boolean,
  "isBeneficial": boolean,
  "nativeRange": "Region(s)",
  "habitat": "Typical habitat",
  "toxicity": "None, or brief toxicity note",
  "bloomSeason": "Season(s)",
  "botanicalFeatures": ["3-4 concise visual ID traits"],
  "lookalikeWarning": "Brief lookalike comparison",
  "description": "2-3 concise informative sentences.",
  "stopProtocol": ["4-5 concrete actionable steps to eradicate (if harmful) OR nurture/grow (if beneficial)"],
  "safetyWarnings": ["Any PPE or pet/skin warnings, empty array if harmless"],
  "careSpecs": { "sunlight": "...", "water": "...", "soil": "...", "propagation": "..." },
  "nativeAlternatives": "Companions (if safe) or native replacements (if invasive)"
}`;
        const parsed = await callGemini(env.GEMINI_API_KEY, [
          { parts: [{ inlineData: { mimeType, data: base64Data } }, { text: prompt }] }
        ]);
        return new Response(JSON.stringify(parsed), { status: 200, headers });
      }

      if (path === '/verify-applicant') {
        const { applicant = {}, domainOk = false } = body;
        const prompt = `You are the AI Identity & Residency Verifier for Plant Patrol.
Evaluate whether this signup is a GENUINE ${applicant.role || 'Townsperson'} vs a spam bot, fake gibberish entry, or spoofed claim.
Applicant:
- Name: ${applicant.name || ''}
- Claimed Role: ${applicant.role || ''}
- Email: ${applicant.email || ''}
- Phone: ${applicant.phone || ''}
- Town / Jurisdiction: ${applicant.town || ''}
- Badge ID: ${applicant.badge || '(none)'}
- Verification Note: ${applicant.proof || ''}
Official domain check passed: ${domainOk ? 'PASSED' : 'FAILED'}.
Respond ONLY with valid JSON:
{
  "verified": boolean,
  "classification": "townsperson" | "park_ranger" | "city_council" | "suspicious" | "unverified",
  "confidenceScore": number,
  "reason": "1-2 clear sentences",
  "checks": [{ "label": "Check label", "passed": boolean }]
}`;
        const parsed = await callGemini(env.GEMINI_API_KEY, [{ parts: [{ text: prompt }] }]);
        return new Response(JSON.stringify(parsed), { status: 200, headers });
      }

      return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message || 'Proxy error' }), { status: 502, headers });
    }
  }
};
