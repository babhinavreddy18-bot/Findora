import type { ReportedItem, VerificationQuestion } from '../types';

export interface ProofEvaluation {
  score: number;
  matchedTerms: string[];
  summary: string;
}

const STOP = new Set([
  'the',
  'and',
  'with',
  'near',
  'from',
  'that',
  'this',
  'have',
  'there',
  'small',
  'inside',
  'item',
]);

function extractTerms(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

/**
 * Evaluates claimant verification answers against the finder's private verification hint
 * and item details to assist staff review (never auto-approves).
 */
export function evaluateVerificationAnswers(
  questions: VerificationQuestion[],
  lostItem?: ReportedItem,
  foundItem?: ReportedItem
): ProofEvaluation | null {
  const answered = questions.filter((q) => q.answered && q.answer);
  if (answered.length === 0) return null;

  const answerText = answered.map((q) => q.answer || '').join(' ');
  const answerTerms = new Set(extractTerms(answerText));

  const referenceText = [
    foundItem?.verificationHint || '',
    lostItem?.verificationHint || '',
    foundItem?.description || '',
    lostItem?.description || '',
  ].join(' ');

  const refTerms = Array.from(new Set(extractTerms(referenceText)));
  if (refTerms.length === 0) {
    return {
      score: 50,
      matchedTerms: [],
      summary: 'No private desk hint recorded — manual staff check recommended.',
    };
  }

  const matchedTerms = refTerms.filter((t) => answerTerms.has(t));
  const hintTerms = extractTerms(
    foundItem?.verificationHint || lostItem?.verificationHint || ''
  );
  const hintMatches = hintTerms.filter((t) => answerTerms.has(t));

  const ratio =
    hintTerms.length > 0
      ? hintMatches.length / Math.max(1, Math.min(4, hintTerms.length))
      : matchedTerms.length / Math.max(1, Math.min(6, refTerms.length));

  const score = Math.min(98, Math.max(15, Math.round(ratio * 100)));

  const summary =
    matchedTerms.length > 0
      ? `Matched ${matchedTerms.length} proof detail${matchedTerms.length > 1 ? 's' : ''}: ${matchedTerms.slice(0, 4).join(', ')}`
      : 'Low keyword overlap with recorded desk notes — inspect carefully.';

  return { score, matchedTerms, summary };
}
