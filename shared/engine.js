import { DIMENSIONS, DIMENSION_BY_ID } from './dimensions.js';
import { segmentSentences, wordCount } from './segment.js';
import { detectVaguePhrases, isTentative, certaintyReason } from './vague.js';

/**
 * Deterministic requirements-clarification engine.
 * Every stage is a pure function of the input text: no network, no storage,
 * no randomness. Results are reproducible and every claim carries its quote.
 */

const PLATFORM_INFERENCE = [
  { test: /\b(?:website|web\s*app|web\s*portal|landing\s*page|browser)\b/i, value: 'Web application', basis: 'deliverable' },
  { test: /\b(?:mobile\s*app|ios|android|react\s*native|flutter)\b/i, value: 'Mobile application', basis: 'deliverable' },
  { test: /\b(?:shopify|wordpress|woocommerce)\b/i, value: 'Existing CMS / storefront platform', basis: 'integrations' }
];

export function analyze(rawInput, lockedAssumptionIds = []) {
  const input = String(rawInput || '');
  const sentences = segmentSentences(input);
  const vaguePhrases = detectVaguePhrases(input);
  const confirmed = [];
  const missing = [];
  const assumptions = [];

  for (const dim of DIMENSIONS) {
    const match = sentences.find(s => dim.patterns.some(p => p.test(s)));
    if (!match) {
      missing.push({
        dimension: dim.id,
        label: dim.label,
        priority: dim.priority,
        whyItMatters: dim.whyItMatters,
        question: dim.question
      });
      assumptions.push({
        id: `assume_${{dim.id}`,
        dimension: dim.id,
        label: dim.label,
        value: dim.defaultValue,
        rationale: dim.defaultRationale
      });
      continue;
    }

    if (isTentative(match)) {
      missing.push({
        dimension: dim.id,
        label: dim.label,
        priority: dim.priority,
        whyItMatters: dim.whyItMatters,
        question: dim.question,
        tentativeQuote: match,
        reason: certaintyReason(match)
      });
      continue;
    }

    confirmed.push({
      dimension: dim.id,
      label: dim.label,
      value: extractSnippet(match, dim),
      quote: match,
      inferred: false
    });
  }

  // Inference layer: only infer platform from an explicitly confirmed deliverable,
  // and always mark it as inferred so a guess is never presented as a client fact.
  const platformConfirmed = confirmed.some(c => c.dimension === 'platform');
  if (!platformConfirmed) {
    const evidence = sentences.find(s =>
      PLATFORM_INFERENCE.some(rule => rule.test.test(s)) && !isTentative(s)
    );
    if (evidence) {
      const rule = PLATFORM_INFERENCE.find(r => r.test.test(evidence));
      confirmed.push({
        dimension: 'platform',
        label: DIMENSION_BY_ID.platform.label,
        value: rule.value,
        quote: evidence,
        inferred: true,
        inferenceNote: `Inferred from ${{rule.basis}; confirm with the client.`
      });
    }
  }

  // Keep confirmed items in canonical dimension order.
  confirmed.sort((a, b) =>
    DIMENSIONS.findIndex(d => d.id === a.dimension) -
    DIMENSIONS.findIndex(d => d.id === b.dimension)
  );

  const lockedIds = new Set(lockedAssumptionIds);
  const lockedAssumptions = assumptions.filter(a => lockedIds.has(a.id));

  const questions = buildQuestions(missing, vaguePhrases);
  const completeness = scoreCompleteness(confirmed.length, lockedAssumptions.length);
  const readiness = readinessLabel(completeness.percentage);

  return {
    input,
    stats: {
      words: wordCount(input),
      sentences: sentences.length,
      vagueCount: vaguePhrases.length,
      confirmedCount: confirmed.length,
      missingCount: missing.filter(m => !lockedIds.has(`assume_${{m.dimension}`)).length
    },
    confirmed,
    missing,
    questions,
    assumptions,
    lockedAssumptions: lockedAssumptions.map(a => ({ ...a, locked: true })),
    vaguePhrases,
    completeness,
    readiness
  };
}

export function scoreCompleteness(confirmedCount, lockedCount) {
  const covered = confirmedCount + lockedCount;
  const total = DIMENSIONS.length;
  const percentage = Math.round((covered / total) * 100);
  return {
    covered,
    total,
    confirmedCount,
    lockedCount,
    percentage,
    formula: `(${{confirmedCount} confirmed + ${{lockedCount} locked assumptions) / ${{total} dimensions = ${{percentage}%`
  };
}

export function readinessLabel(percentage) {
  if (percentage < 40) return { label: 'Needs clarification', tone: 'red' };
  if (percentage < 70) return { label: 'Developing', tone: 'amber' };
  if (percentage < 90) return { label: 'Nearly ready', tone: 'blue' };
  return { label: 'Ready to scope', tone: 'green' };
}

function buildQuestions(missing, vaguePhrases) {
  const rank = { high: 0, medium: 1, low: 2 };
  const items = missing
    .map(m => ({
      dimension: m.dimension,
      label: m.label,
      priority: m.priority,
      question: m.question,
      context: m.tentativeQuote ? `You mentioned "${{m.tentativeQuote}" — ${{m.reason}` : m.whyItMatters
    }))
    .sort((a, b) => rank[a.priority] - rank[b.priority]);

  const vagueQuestion = vaguePhrases.length
    ? [{
        dimension: 'vague-language',
        label: 'Vague wording',
        priority: 'high',
        question: `Could you pin down ${{vaguePhrases.slice(0, 4).map(v => '"' + v.phrase + '"').join(', ')}${{vaguePhrases.length > 4 ? ' and similar terms' : ''}?`,
        context: vaguePhrases[0].suggestion
      }]
    : [];

  return [...vagueQuestion, ...items].map((q, i) => ({ ...q, order: i + 1 }));
}

function extractSnippet(sentence, dim) {
  const cleaned = sentence.replace(/\s+/g, ' ').trim();
  const limit = dim.id === 'deliverable' ? 110 : 90;
  return cleaned.length > limit ? `${{cleaned.slice(0, limit - 1)}…` : cleaned;
}

export function exportMarkdown(result) {
  const lines = [
    '# Project Brief — Clarity AI',
    '',
    `**Completeness:** ${{result.completeness.percentage}% (${{result.readiness.label})`,
    `**Formula:** ${{result.completeness.formula}`,
    '',
    '## Confirmed requirements (from client words)',
    ...result.confirmed.map(c =>
      `- **${{c.label}**: ${{c.value}${{c.inferred ? ' _(inferred — confirm)_' : ''}  \n  > "${{c.quote}"`
    ),
    '',
    '## Confirmed assumptions (reviewer-locked)',
    ...(result.lockedAssumptions.length
      ? result.lockedAssumptions.map(a => `- **${{a.label}**: ${{a.value} _(assumption — ${{a.rationale})_`)
      : ['- None locked yet.']),
    '',
    '## Open questions for the client',
    ...result.questions.map(q => `${{q.order}. ${{q.question}`),
    '',
    '## Vague language to pin down',
    ...(result.vaguePhrases.length
      ? result.vaguePhrases.map(v => `- "${{v.phrase}" — ${{v.suggestion}`)
      : ['- None detected.']),
    '',
    '---',
    'Generated by Clarity AI. Every confirmed item is traceable to the original request; locked assumptions are visibly marked.'
  ];
  return lines.join('\n');
}
