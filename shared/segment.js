/**
 * Sentence segmentation for messy real-world input (WhatsApp, email, voice transcripts).
 * Splits on hard boundaries first, then on soft boundaries only when a chunk is long
 * and clearly contains multiple ideas. Keeps each segment's original wording so
 * every extracted claim can be traced back to exact source text.
 */

const HARD_BREAK = /[\r\n]+|(?<=[.!?])\s+(?=[A-Z0-9"'(₹$])|(?<=[;:])\s+|•\s*|[-*]\s+/;
const SOFT_BREAK = /\s+(?:also|and\s+we|plus|but|however|also\s+need|we\s+need|it\s+should|they\s+want)\s+/i;

export function segmentSentences(input) {
  if (!input || !input.trim()) return [];

  const raw = input
    .replace(/\r\n?/g, '\n')
    .split(HARD_BREAK)
    .map(s => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  const segments = [];
  for (const chunk of raw) {
    if (chunk.length <= 160 || !SOFT_BREAK.test(chunk)) {
      segments.push(chunk);
      continue;
    }
    for (const part of chunk.split(SOFT_BREAK)) {
      if (part.trim()) segments.push(part.trim());
    }
  }
  return segments;
}

export function wordCount(input) {
  const trimmed = (input || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
