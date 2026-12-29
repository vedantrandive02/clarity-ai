import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, exportMarkdown, scoreCompleteness, readinessLabel, segmentSentences } from './index.js';
import { SAMPLES } from './samples.js';

test('empty input yields zero completeness and twelve missing dimensions', () => {
  const r = analyze('');
  assert.equal(r.completeness.percentage, 0);
  assert.equal(r.missing.length, 12);
  assert.equal(r.confirmed.length, 0);
  assert.equal(r.readiness.label, 'Needs clarification');
});

test('every confirmed claim is traceable to an exact sentence from the input', () => {
  for (const sample of SAMPLES) {
    const r = analyze(sample.text);
    const sentences = segmentSentences(sample.text);
    for (const item of r.confirmed) {
      assert.ok(sentences.includes(item.quote), `Quote missing for ${{item.dimension}`);
      assert.ok(sample.text.includes(item.quote), `Source text missing for ${{item.dimension}`);
    }
  }
});

test('tentative statements never become confirmed requirements', () => {
  const r = analyze('We want a website. Maybe we will add a Telegram bot, not sure yet.');
  const telegram = r.confirmed.find(c => /telegram/i.test(c.quote));
  assert.equal(telegram, undefined);
  assert.ok(r.missing.some(m => m.tentativeQuote && /Telegram/i.test(m.tentativeQuote)));
});

test('platform inference is tagged as inferred and never as client-stated', () => {
  const r = analyze('Build a website for our clinic.');
  const platform = r.confirmed.find(c => c.dimension === 'platform');
  assert.ok(platform, 'platform should be inferred');
  assert.equal(platform.inferred, true);
  assert.match(platform.inferenceNote, /Inferred/);
});

test('vague language is flagged with actionable suggestions', () => {
  const r = analyze('Need a modern, affordable website ASAP.');
  const phrases = r.vaguePhrases.map(v => v.phrase.toLowerCase());
  assert.ok(phrases.includes('modern'));
  assert.ok(phrases.includes('affordable'));
  assert.ok(phrases.includes('asap'));
  assert.ok(r.questions.some(q => q.dimension === 'vague-language'));
});

test('locking assumptions raises completeness without claiming them as client facts', () => {
  const r0 = analyze('Build a website for our clinic.');
  const ids = r0.assumptions.slice(0, 4).map(a => a.id);
  const r1 = analyze('Build a website for our clinic.', ids);
  assert.ok(r1.completeness.percentage > r0.completeness.percentage);
  assert.equal(r1.lockedAssumptions.length, 4);
  assert.equal(r1.confirmed.some(c => c.quote === r1.lockedAssumptions[0].value), false);
  const md = exportMarkdown(r1);
  assert.match(md, /Confirmed assumptions \(reviewer-locked\)/);
  assert.match(md, /assumption —/);
});

test('completeness formula and readiness labels are transparent', () => {
  assert.deepEqual(scoreCompleteness(6, 2), {
    covered: 8, total: 12, confirmedCount: 6, lockedCount: 2,
    percentage: 67, formula: '(6 confirmed + 2 locked assumptions) / 12 dimensions = 67%'
  });
  assert.equal(readinessLabel(20).label, 'Needs clarification');
  assert.equal(readinessLabel(55).label, 'Developing');
  assert.equal(readinessLabel(80).label, 'Nearly ready');
  assert.equal(readinessLabel(100).label, 'Ready to scope');
});
