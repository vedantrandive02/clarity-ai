/**
 * Vague-language detection. Flags wording that must be pinned down before
 * anyone can price or schedule the work.
 */

const VAGUE_TERMS = [
  { phrase: 'modern', suggestion: 'Name 2–3 reference sites or a visual style.' },
  { phrase: 'simple', suggestion: 'List the exact features that count as "simple".' },
  { phrase: 'affordable', suggestion: 'Give a concrete budget range or ceiling.' },
  { phrase: 'asap', suggestion: 'Give a real date or a number of weeks.' },
  { phrase: 'urgent', suggestion: 'Give a real date and explain what is fixed.' },
  { phrase: 'quickly', suggestion: 'Define the target delivery window.' },
  { phrase: 'nice', suggestion: 'Describe the measurable outcome you want.' },
  { phrase: 'user-friendly', suggestion: 'Name the primary user and key task.' },
  { phrase: 'maybe', suggestion: 'Decide yes or no; maybe items are out of scope.' },
  { phrase: 'might', suggestion: 'Resolve this before estimating.' },
  { phrase: 'could', suggestion: 'Resolve this before estimating.' },
  { phrase: 'perhaps', suggestion: 'Resolve this before estimating.' },
  { phrase: 'something like', suggestion: 'Provide a concrete example.' },
  { phrase: 'etc', suggestion: 'List the remaining items explicitly.' },
  { phrase: 'and so on', suggestion: 'List the remaining items explicitly.' },
  { phrase: 'good-looking', suggestion: 'Provide visual references or brand guidelines.' },
  { phrase: 'fast', suggestion: 'Define the performance target (e.g. <2s load).' }
];

const CERTAINTY_MARKERS = /\b(?:maybe|might|could|perhaps|possibly|not\s+sure|unsure|if\s+possible|ideally|considering|thinking\s+of|would\s+like|tentatively|roughly|around\s+about|i\s+guess|i\s+think|probably|let'?s\s+say)\b/i;

export function detectVaguePhrases(input) {
  const lower = (input || '').toLowerCase();
  const found = [];
  for (const term of VAGUE_TERMS) {
    const re = new RegExp('\\b' + term.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    let m;
    while ((m = re.exec(lower)) !== null) {
      found.push({
        phrase: originalCase(input, m.index, term.phrase.length),
        suggestion: term.suggestion,
        index: m.index
      });
    }
  }
  return found.sort((a, b) => a.index - b.index);
}

export function isTentative(sentence) {
  return CERTAINTY_MARKERS.test(sentence);
}

export function certaintyReason(sentence) {
  const match = sentence.match(CERTAINTY_MARKERS);
  return match ? 'Contains uncertain wording: "' + match[0] + '"' : '';
}

function originalCase(text, index, length) {
  return (text || '').slice(index, index + length);
}
