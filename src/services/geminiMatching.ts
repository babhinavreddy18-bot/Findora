import type { AIMatch, ReportedItem } from '../types';
import { computePotentialMatches } from './matchingEngine';

const geminiApiKey = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

export const isGeminiConfigured = Boolean(
  geminiApiKey && geminiApiKey.trim().length > 10
);

interface GeminiCandidateResponse {
  matches?: Array<{
    lostItemId: string;
    foundItemId: string;
    confidence: number;
    reasons: string[];
  }>;
}

/**
 * Scans all open lost & found items for new candidate matches.
 * Uses Gemini API when VITE_GEMINI_API_KEY is configured, otherwise falls back
 * to the deterministic local heuristic matching engine.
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

  if (isGeminiConfigured && geminiApiKey) {
    try {
      const prompt = `You are a Lost & Found matching engine. Compare these LOST items with FOUND items and identify likely matches that are not already paired.
Return ONLY valid JSON matching: {"matches":[{"lostItemId":"...","foundItemId":"...","confidence":0-100,"reasons":["...","..."]}]}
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
  }))
)}`;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(
          geminiApiKey
        )}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );

      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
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
                confidence: Math.max(0, Math.min(100, Math.round(candidate.confidence))),
                reasons: candidate.reasons.slice(0, 4),
                verificationStatus: 'unverified',
                engineMode: 'gemini_vision',
                createdAt: new Date().toISOString(),
              });
            }
          }

          return { newMatches: validMatches, mode: 'gemini' };
        }
      }
    } catch {
      // Fall through to local heuristic engine if Gemini request fails
    }
  }

  // Local heuristic scan across all open lost items
  await new Promise((r) => setTimeout(r, 300));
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
