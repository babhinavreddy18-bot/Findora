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
  'into',
  'desk',
  'around',
]);

const SYNONYM_GROUPS: string[][] = [
  ['laptop', 'macbook', 'notebook', 'ultrabook', 'chromebook', 'thinkpad'],
  ['phone', 'smartphone', 'iphone', 'android', 'mobile', 'galaxy', 'pixel'],
  ['headphones', 'earphones', 'airpods', 'earbuds', 'headset', 'sony', 'bose'],
  ['wallet', 'purse', 'cardholder', 'bifold', 'clutch', 'pouch'],
  ['keys', 'keychain', 'lanyard', 'fob', 'keyring'],
  ['watch', 'smartwatch', 'wristwatch', 'timepiece', 'seiko', 'applewatch'],
  ['bag', 'backpack', 'satchel', 'tote', 'duffel', 'sleeve', 'case'],
  ['id', 'card', 'badge', 'passport', 'license', 'permit'],
  ['book', 'textbook', 'notebook', 'moleskine', 'diary', 'binder'],
  ['silver', 'grey', 'gray', 'metallic', 'space'],
  ['black', 'matte', 'charcoal', 'dark', 'midnight'],
  ['brown', 'cognac', 'tan', 'leather', 'camel'],
  ['blue', 'navy', 'cobalt', 'indigo'],
];

const BRAND_TOKENS = new Set([
  'apple',
  'macbook',
  'iphone',
  'airpods',
  'sony',
  'samsung',
  'dell',
  'hp',
  'lenovo',
  'asus',
  'bose',
  'jbl',
  'seiko',
  'casio',
  'rolex',
  'nike',
  'adidas',
  'moleskine',
  'logitech',
  'anker',
]);

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function expandWithSynonyms(tokens: string[]): Set<string> {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    for (const group of SYNONYM_GROUPS) {
      if (group.includes(token)) {
        for (const syn of group) expanded.add(syn);
      }
    }
  }
  return expanded;
}

function bigrams(str: string): Set<string> {
  const res = new Set<string>();
  for (let i = 0; i < str.length - 1; i++) {
    res.add(str.slice(i, i + 2));
  }
  return res;
}

function diceSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return 0;
  const ba = bigrams(a);
  const bb = bigrams(b);
  let overlap = 0;
  for (const bg of ba) {
    if (bb.has(bg)) overlap++;
  }
  return (2 * overlap) / (ba.size + bb.size);
}

function computeLocationScore(locA: string, locB: string): {
  points: number;
  reason?: string;
} {
  const a = locA.trim().toLowerCase();
  const b = locB.trim().toLowerCase();
  if (a === b) {
    return { points: 25, reason: `Exact location match: ${locA}` };
  }
  const tokensA = new Set(normalizeTokens(a));
  const tokensB = new Set(normalizeTokens(b));
  const shared = [...tokensA].filter((t) => tokensB.has(t) && t.length > 2);
  if (shared.length > 0) {
    return {
      points: 16,
      reason: `Nearby campus zone (${shared.slice(0, 2).join(' ')})`,
    };
  }
  return { points: 0 };
}

/**
 * Upgraded local matching engine:
 * - Category & brand/color weighting
 * - Synonym-expanded + fuzzy bigram keyword matching
 * - Partial & exact campus location proximity
 * - Continuous time-decay scoring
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

  const newRawTokens = normalizeTokens(`${newItem.name} ${newItem.description}`);
  const newExpanded = expandWithSynonyms(newRawTokens);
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

    // 1. Category match (up to 32 pts)
    if (candidate.category === newItem.category) {
      score += 32;
      reasons.push(`Category match: ${newItem.category}`);
    }

    // 2. Location proximity (up to 25 pts)
    const locMatch = computeLocationScore(newItem.location, candidate.location);
    score += locMatch.points;
    if (locMatch.reason) reasons.push(locMatch.reason);

    // 3. Time-window decay (up to 18 pts)
    const timeDiffHours =
      Math.abs(
        new Date(newItem.dateTime).getTime() -
          new Date(candidate.dateTime).getTime()
      ) /
      (1000 * 60 * 60);

    if (!Number.isNaN(timeDiffHours)) {
      if (timeDiffHours <= 3) {
        score += 18;
        reasons.push('Reported within 3 hours of each other');
      } else if (timeDiffHours <= 24) {
        score += 13;
        reasons.push('Reported within 24 hours');
      } else if (timeDiffHours <= 72) {
        score += 7;
        reasons.push('Reported within 3 days');
      }
    }

    // 4. Semantic + fuzzy keyword & brand overlap (up to 25 pts)
    const candRawTokens = normalizeTokens(
      `${candidate.name} ${candidate.description}`
    );
    const candExpanded = expandWithSynonyms(candRawTokens);

    const directHits: string[] = [];
    let brandBonus = 0;
    let fuzzyScore = 0;

    for (const token of newRawTokens) {
      if (candExpanded.has(token)) {
        directHits.push(token);
        if (BRAND_TOKENS.has(token)) brandBonus += 4;
      } else {
        for (const ct of candRawTokens) {
          if (diceSimilarity(token, ct) >= 0.78) {
            directHits.push(token);
            break;
          }
        }
      }
    }

    // Also check synonym intersection
    for (const syn of newExpanded) {
      if (candExpanded.has(syn) && !directHits.includes(syn)) {
        fuzzyScore += 2;
      }
    }

    const uniqueHits = Array.from(new Set(directHits));
    const keywordPoints = Math.min(
      25,
      uniqueHits.length * 6 + Math.min(8, brandBonus) + Math.min(6, fuzzyScore)
    );
    score += keywordPoints;

    if (uniqueHits.length > 0) {
      reasons.push(`Matching attributes: ${uniqueHits.slice(0, 4).join(', ')}`);
    }

    if (score >= 48) {
      results.push({
        id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        lostItemId: lostId,
        foundItemId: foundId,
        confidence: Math.min(96, Math.round(score)),
        reasons: reasons.slice(0, 4),
        verificationStatus: 'unverified',
        engineMode: 'demo_heuristic',
        createdAt: new Date().toISOString(),
      });
    }
  }

  return results.sort((a, b) => b.confidence - a.confidence);
}
