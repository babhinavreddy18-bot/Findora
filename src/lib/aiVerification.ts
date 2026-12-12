import type { ReportedItem, VerificationQuestion } from '../types';

export interface ProofEvaluation {
  score: number;
  matchedTerms: string[];
  hintMatches: string[];
  passed: boolean;
  summary: string;
}

export interface AnswerValidation {
  valid: boolean;
  reason?: string;
}

const STOP = new Set([
  'the',
  'and',
  'for',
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
  'was',
  'were',
  'are',
  'has',
  'had',
  'its',
  'my',
  'our',
  'your',
  'last',
  'case',
]);

const INVALID_PLACEHOLDERS = new Set([
  'idk',
  'na',
  'n/a',
  'none',
  'nothing',
  'nil',
  'null',
  'test',
  'testing',
  'asdf',
  'qwerty',
  'xyz',
  'abc',
  '123',
  '1234',
  'yes',
  'no',
  'same',
  'wrong',
  'false',
  'true',
  'dont know',
  "don't know",
  'no idea',
  'not sure',
  'forgot',
  'unknown',
]);

function extractTerms(text: string): string[] {
  const normalized = text
    .toLowerCase()
    // Collapse dotted initials like "D.O." -> "do" so they match reliably
    .replace(/\b([a-z])\.([a-z])\.?/g, '$1$2')
    .replace(/[^a-z0-9\s]/g, ' ');

  return normalized
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP.has(w));
}

/**
 * Validates a single ownership verification answer before submission.
 * Strictly blocks empty, placeholder, gibberish, or repeated-character responses.
 */
export function validateSingleAnswer(answer: string): AnswerValidation {
  const trimmed = answer.trim();
  if (trimmed.length < 4) {
    return {
      valid: false,
      reason: 'Answer is too short. Provide specific ownership details (at least 4 characters).',
    };
  }

  const lower = trimmed.toLowerCase().replace(/[.!?,]+$/g, '').trim();
  if (INVALID_PLACEHOLDERS.has(lower)) {
    return {
      valid: false,
      reason: 'Rejected: placeholder or non-specific answers are not accepted for ownership verification.',
    };
  }

  // Reject repeated single characters like "aaaa", "11111"
  if (/^(.)\1{3,}$/.test(lower.replace(/\s+/g, ''))) {
    return {
      valid: false,
      reason: 'Rejected: please enter a genuine, descriptive ownership answer.',
    };
  }

  const terms = extractTerms(trimmed);
  if (terms.length === 0) {
    return {
      valid: false,
      reason: 'Rejected: answer must contain meaningful identifying details.',
    };
  }

  return { valid: true };
}

/**
 * Evaluates claimant verification answers against the finder's private verification hint
 * and item details. Strictly rejects wrong or mismatched answers (including demo items).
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

  // If any answer is a placeholder or gibberish, fail immediately
  const hasInvalid = answered.some(
    (q) => !validateSingleAnswer(q.answer || '').valid
  );
  if (hasInvalid) {
    return {
      score: 10,
      matchedTerms: [],
      hintMatches: [],
      passed: false,
      summary: 'Rejected: one or more answers were invalid or non-specific.',
    };
  }

  const hintText = [
    foundItem?.verificationHint || '',
    lostItem?.verificationHint || '',
  ].join(' ');
  const hintTerms = Array.from(new Set(extractTerms(hintText)));
  const hintMatches = hintTerms.filter((t) => answerTerms.has(t));

  const referenceText = [
    hintText,
    foundItem?.description || '',
    lostItem?.description || '',
    foundItem?.location || '',
    lostItem?.location || '',
  ].join(' ');

  const refTerms = Array.from(new Set(extractTerms(referenceText)));
  if (refTerms.length === 0) {
    return {
      score: 50,
      matchedTerms: [],
      hintMatches: [],
      passed: false,
      summary: 'No private desk hint recorded — cannot auto-verify without staff proof.',
    };
  }

  const matchedTerms = refTerms.filter((t) => answerTerms.has(t));

  const ratio =
    hintTerms.length > 0
      ? hintMatches.length / Math.max(1, Math.min(3, hintTerms.length))
      : matchedTerms.length / Math.max(2, Math.min(5, refTerms.length));

  let score = Math.min(98, Math.max(10, Math.round(ratio * 100)));

  // Strictly fail if private verification hint exists and zero hint terms matched
  const passed =
    hintTerms.length > 0
      ? hintMatches.length >= 1 && score >= 40
      : matchedTerms.length >= 2 && score >= 50;

  if (!passed) {
    score = Math.min(score, 30);
  }

  const summary = passed
    ? `Matched ${matchedTerms.length} proof detail${matchedTerms.length > 1 ? 's' : ''}: ${matchedTerms.slice(0, 4).join(', ')}`
    : hintTerms.length > 0
      ? 'Wrong answer: response did not match the private ownership proof on file.'
      : 'Wrong answer: insufficient overlap with recorded item details.';

  return { score, matchedTerms, hintMatches, passed, summary };
}
