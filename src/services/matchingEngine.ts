import type { AIMatch, ReportedItem } from '../types';

const STOP_WORDS = new Set([
  'the',
  'and',
  'with',
  'near',
  'from',
  'that',
  'this',
  'have',
  'inside',
  'found',
  'lost',
  'item',
  'report',
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
  );
}

/**
 * Local heuristic matching engine.
 * Designed with a clean interface so Gemini multimodal embeddings / vision comparison
 * can be plugged in later without changing UI consumers.
 */
export function computePotentialMatches(
  newItem: ReportedItem,
  existingItems: ReportedItem[],
  existingMatches: AIMatch[]
): AIMatch[] {
  const targetType = newItem.type === 'lost' ? 'found' : 'lost';
  const candidates = existingItems.filter(
    (item) => item.type === targetType && item.status !== 'recovered'
  );

  const newTokens = tokenize(`${newItem.name} ${newItem.description}`);
  const results: AIMatch[] = [];

  for (const candidate of candidates) {
    const lostId = newItem.type === 'lost' ? newItem.id : candidate.id;
    const foundId = newItem.type === 'found' ? newItem.id : candidate.id;

    const alreadyExists = existingMatches.some(
      (m) => m.lostItemId === lostId && m.foundItemId === foundId
    );
    if (alreadyExists) continue;

    let score = 0;
    const reasons: string[] = [];

    if (candidate.category === newItem.category) {
      score += 40;
      reasons.push(`Exact category match: ${newItem.category}`);
    }

    if (candidate.location === newItem.location) {
      score += 25;
      reasons.push(`Same campus location: ${newItem.location}`);
    }

    const timeDiffHours =
      Math.abs(
        new Date(newItem.dateTime).getTime() -
          new Date(candidate.dateTime).getTime()
      ) /
      (1000 * 60 * 60);

    if (!Number.isNaN(timeDiffHours) && timeDiffHours <= 24) {
      score += 15;
      reasons.push('Reported within 24 hours of each other');
    }

    const candidateTokens = tokenize(
      `${candidate.name} ${candidate.description}`
    );
    const shared: string[] = [];
    for (const token of newTokens) {
      if (candidateTokens.has(token)) {
        shared.push(token);
      }
    }

    if (shared.length > 0) {
      score += Math.min(20, shared.length * 7);
      reasons.push(`Shared keywords: ${shared.slice(0, 4).join(', ')}`);
    }

    if (score >= 50) {
      results.push({
        id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        lostItemId: lostId,
        foundItemId: foundId,
        confidence: Math.min(95, score),
        reasons,
        verificationStatus: 'unverified',
        engineMode: 'demo_heuristic',
        createdAt: new Date().toISOString(),
      });
    }
  }

  return results;
}
