import type { AIMatch, ReportedItem } from '../types';
import { computePotentialMatches } from './matchingEngine';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

export const isGeminiConfigured = Boolean(
  geminiApiKey && geminiApiKey.trim().length > 10
);

const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-2.5-flash'] as const;

interface GeminiCandidateResponse {
  matches?: Array<{
    lostItemId: string;
    foundItemId: string;
    confidence: number;
    reasons: string[];
  }>;
}

function extractInlineImagePart(imageUrl: string): {
  inlineData: { mimeType: string; data: string };
} | null {
  if (!imageUrl.startsWith('data:image/')) return null;
  const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/.exec(imageUrl);
  if (!match) return null;
  return {
    inlineData: {
      mimeType: match[1],
      data: match[2],
    },
  };
}

async function callGeminiWithFallback(
  parts: Array<
    | { text: string }
    | { inlineData: { mimeType: string; data: string } }
  >
): Promise<string | null> {
  if (!geminiApiKey) return null;

  for (const model of GEMINI_MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
          geminiApiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              responseMimeType: 'application/json',
              temperature: 0.2,
            },
          }),
        }
      );

      if (!response.ok) continue;

      const data = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawText) return rawText;
    } catch {
      // Try next fallback model
    }
  }
  return null;
}

/**
 * Scans all open lost & found items for new candidate matches.
 * Uses Gemini multimodal API (with model fallback) when VITE_GEMINI_API_KEY is set,
 * otherwise runs the upgraded semantic + fuzzy local matching engine.
 */
export async function runAIMatchScan(
  items: ReportedItem[],
  existingMatches: AIMatch[]
): Promise<{
  newMatches: AIMatch[];
  mode: 'gemini' | 'heuristic';
}> {
  const openLost = items.filter(
    (i) => i.type === 'lost' && i.status !== 'recovered'
  );
  const openFound = items.filter(
    (i) => i.type === 'found' && i.status !== 'recovered'
  );

  if (openLost.length === 0 || openFound.length === 0) {
    return { newMatches: [], mode: isGeminiConfigured ? 'gemini' : 'heuristic' };
  }

  if (isGeminiConfigured) {
    const promptText = `You are a precision Lost & Found AI matching engine.
Compare the LOST items with the FOUND items below (and any attached item photos) to identify likely matches that are not already paired.
Consider: visual similarity, category, brand/model, color, location proximity, and time window.
Return ONLY valid JSON:
{"matches":[{"lostItemId":"...","foundItemId":"...","confidence":0-100,"reasons":["short reason 1","short reason 2"]}]}
Only include pairs with confidence >= 55.

LOST ITEMS:
${JSON.stringify(
  openLost.map((i) => ({
    id: i.id,
    name: i.name,
    category: i.category,
    description: i.description,
    location: i.location,
    dateTime: i.dateTime,
    hasInlinePhoto: i.imageUrl.startsWith('data:image/'),
  }))
)}

FOUND ITEMS:
${JSON.stringify(
  openFound.map((i) => ({
    id: i.id,
    name: i.name,
    category: i.category,
    description: i.description,
    location: i.location,
    dateTime: i.dateTime,
    hasInlinePhoto: i.imageUrl.startsWith('data:image/'),
  }))
)}`;

    const parts: Array<
      { text: string } | { inlineData: { mimeType: string; data: string } }
    > = [{ text: promptText }];

    // Attach up to 6 compressed inline photos for multimodal visual matching
    const photoCandidates = [...openLost, ...openFound]
      .filter((i) => i.imageUrl.startsWith('data:image/'))
      .slice(0, 6);

    for (const item of photoCandidates) {
      const inline = extractInlineImagePart(item.imageUrl);
      if (inline) {
        parts.push({ text: `Photo for ${item.type.toUpperCase()} item ${item.id} (${item.name}):` });
        parts.push(inline);
      }
    }

    const rawText = await callGeminiWithFallback(parts);
    if (rawText) {
      try {
        const parsed = JSON.parse(rawText) as GeminiCandidateResponse;
        const validMatches: AIMatch[] = [];

        for (const candidate of parsed.matches ?? []) {
          const alreadyExists = existingMatches.some(
            (m) =>
              m.lostItemId === candidate.lostItemId &&
              m.foundItemId === candidate.foundItemId
          );
          const lostExists = openLost.some((i) => i.id === candidate.lostItemId);
          const foundExists = openFound.some((i) => i.id === candidate.foundItemId);

          if (!alreadyExists && lostExists && foundExists) {
            validMatches.push({
              id: `match-ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              lostItemId: candidate.lostItemId,
              foundItemId: candidate.foundItemId,
              confidence: Math.max(
                0,
                Math.min(100, Math.round(candidate.confidence))
              ),
              reasons: candidate.reasons.slice(0, 4),
              verificationStatus: 'unverified',
              engineMode: 'gemini_vision',
              createdAt: new Date().toISOString(),
            });
          }
        }

        if (validMatches.length > 0) {
          return { newMatches: validMatches, mode: 'gemini' };
        }
      } catch {
        // Fall through to local semantic engine if JSON parse fails
      }
    }
  }

  // Upgraded semantic + fuzzy local matching scan
  await new Promise((r) => setTimeout(r, 220));
  const discovered: AIMatch[] = [];
  let workingMatches = [...existingMatches];

  for (const lostItem of openLost) {
    const foundForLost = computePotentialMatches(
      lostItem,
      openFound,
      workingMatches
    );
    if (foundForLost.length > 0) {
      discovered.push(...foundForLost);
      workingMatches = [...foundForLost, ...workingMatches];
    }
  }

  return { newMatches: discovered, mode: 'heuristic' };
}
