# Architecture — Clarity AI

The analyzer is a deterministic pipeline. Every stage is a pure function of the raw request, so there is no model latency, no hallucination, and no data leaving the browser.

## Pipeline

1. **Segmentation** (`shared/segment.js`): splits WhatsApp/email/transcript text on hard boundaries (newlines, bullets, sentence punctuation) and long soft boundaries so claims stay traceable to exact source wording.
2. **Dimension matching** (`shared/dimensions.js`): 12 conservative lexical rule sets. A dimension is only matched when a segment actually contains supporting language.
3. **Certainty filter** (`shared/vague.js`): tentative statements (`maybe`, `might`, `not sure`, `if possible`, `considering`, …) are demoted out of Confirmed into Missing with the exact quote and reason. They never become commitments.
4. **Inference layer** (`shared/engine.js`): platform can be inferred from an explicitly confirmed deliverable (e.g. "website" → Web application), and is always tagged `inferred: true` with a note.
5. **Vague-language detector** (`shared/vague.js`): flags ambiguous terms with concrete suggestions.
6. **Scoring** (`shared/engine.js`):
   `completeness = round((confirmed + lockedAssumptions) / 12 * 100)`
   Readiness: `<40` Needs clarification · `<70` Developing · `<90` Nearly ready · `>=90` Ready to scope. The formula is displayed in the UI.
7. **Export** (`shared/engine.js`): Markdown brief separating confirmed facts, locked assumptions, open questions, and vague terms.

## Data contract

`shared/index.d.ts` defines the typed contract (`AnalysisResult`, `ConfirmedItem`, `MissingItem`, `Assumption`, `Question`, `VaguePhrase`) consumed by the TypeScript React client. The runtime engine is plain ESM JavaScript so both the browser and Express/Vercel can import it directly without a compile step.

## Privacy boundary

- The client imports `shared/index.js` directly and calls `analyze()` locally.
- Express serves static files, `/api/health`, and `/api/analyze` (disabled unless `ENABLE_ANALYZE_API=true`).
- No database, no cookies, no analytics, no request-body logging.

## Round 2 → Round 3 upgrade path

The deterministic engine is designed as the verification layer for a future AI pass: a language model may *suggest* paraphrases or question ordering, but a claim only reaches Confirmed if its supporting quote genuinely appears in the request.
