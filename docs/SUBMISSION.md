# Round 2 Submission Notes — Clarity AI (Team Blue Lock)

- **Team:** Blue Lock · **Team lead / GitHub:** `vedantrandive02` · **Contact:** `randivevedant02@gmail.com`
- **Repository:** https://github.com/vedantrandive02/clarity-ai
- **Live demo:** https://clarity-ai-kappa-six.vercel.app
- **CI:** GitHub Actions — `npm install`, `npm test`, `npm run build` (passing on `main`)

## Completed features (F1–F12)

All twelve features planned for Round 2 are implemented and wired to a working UI:

- **F1 Request intake** — multiline paste, live word count, four realistic one-click samples (`shared/samples.js`).
- **F2 12-dimension scan** — deliverable, platform, features, audience, timeline, budget, design, content, integrations, success metrics, existing assets, maintenance (`shared/dimensions.js`).
- **F3 Confirmed requirements** — dimension badge, extracted value, exact source quote, and `INFERRED` tag where derived.
- **F4 Missing details** — priority, why it matters, exact resolving question, plus tentative-quote explanation when uncertainty demoted a statement.
- **F5 Client questions** — prioritised, individually copyable, and copyable as a complete client-ready message.
- **F6 Suggested assumptions** — one-tap lock; locked items raise completeness and are exported under a separate "Confirmed assumptions (reviewer-locked)" heading.
- **F7 Vague-language detection** — 17 vague/uncertain terms with concrete pin-down suggestions.
- **F8 Completeness and readiness** — percentage, four readiness labels, progress bar, and visible formula breakdown.
- **F9 Export** — copy full brief, copy a section, copy questions, or download Markdown.
- **F10 Privacy** — analysis executes in the browser; no accounts, storage, analytics, or server calls by default.
- **F11 Stale-input warning** — shown when the input no longer matches the analysed text.
- **F12 Responsive workspace** — split-pane on desktop, stacked on mobile, accessible labels and focus outlines.

## UI/UX design system

- **Visual hierarchy:** sticky glass header, numbered step eyebrows (`01 · Input`, `02 · Output`), tokenised dark theme with a one-click light theme (persisted in `localStorage`).
- **Readability at a glance:** animated radial completeness ring (`ScoreRing.tsx`), readiness badge, clickable stat tiles, and a 12-tile coverage map colour-coded by confirmed / assumed / missing status.
- **Four separated views:** tabbed `Confirmed`, `Missing`, `Questions` and `Assumptions` panels (plus an `Overview` action plan), each with section-level copy actions and tailored empty states.
- **Feedback and speed:** one-click sample cards that analyze immediately, stale-input banner with inline refresh, `Ctrl/⌘ + Enter` shortcut, toast confirmations for copy/download/analysis, and quote blocks that visually tie every fact to the client's exact words.
- **Polish:** custom SVG brand favicon, focus-visible rings, reduced-motion support, thin scrollbars and horizontal tab scrolling on narrow screens.

## Technology and implementation details

- **Frontend:** React 19, TypeScript 5.9, Vite 7, Tailwind CSS 4, lucide-react.
- **Engine:** deterministic pure ES modules in `shared/` with a TypeScript declaration contract (`shared/index.d.ts`). Sentence segmentation → per-dimension lexical rules → certainty filter → tagged inference → vague detection → transparent scoring → Markdown export.
- **Backend:** Node 20+ / Express 4. Serves the production React build, `GET /api/health`, and opt-in `POST /api/analyze`.
- **Tests:** `node --test shared/*.test.js` — 7 test groups covering empty input, quote traceability across all 4 samples, tentative demotion, tagged inference, vague detection, assumption locking, and scoring formula. CI runs `npm install`, `npm test`, and `npm run build` on Node 22 in the cloud via GitHub Actions.
- **Deployment:** Vercel Services (`vercel.json` declares `client` Vite and `server` Express services, plus `/api/(.*)` and `/(.*)` rewrites) serving the SPA and Express API from one public link. `api/index.js` remains available as a classic serverless entry point.

## Explanation of changes made to the original plan

1. **Added a thin Express server (stack change).** Round 1 specified "Backend: None (Round 1-2)". For Round 2 we introduced Node + Express for three concrete reasons: (a) a single-origin production host for the React build, (b) a `/api/health` endpoint for demo monitoring, and (c) a foundation for the Round 3 integrations and optional API. The privacy promise is unchanged: the browser still runs `analyze()` locally by default, and `/api/analyze` returns HTTP 403 unless `ENABLE_ANALYZE_API=true`. Nothing is stored or logged on the server.
2. **Engine authored as ESM JavaScript with `.d.ts` types.** Round 1 specified a TypeScript engine. Sharing one runtime module between Vite and Express/Vercel without a separate server compilation step reduced deployment risk while keeping the full TypeScript contract for the UI via `shared/index.d.ts`.
3. **Deployment target changed to Vercel.** Round 1 suggested Vercel / GitHub Pages. GitHub Pages cannot run Express, so Vercel was selected to keep the Express layer live on the public demo link.
4. **Rule-based AI pass deferred to Round 3 as planned.** No LLM calls exist in this build, so the demo works offline, instantly, and deterministically.

## Three major improvements to complete in Round 3

1. **AI-assisted re-analysis with quote verification** — an optional LLM pass for paraphrasing and question prioritisation, gated behind a deterministic quote-verification layer so no claim reaches Confirmed without exact supporting text in the request.
2. **In-place clarification loop** — the client answers each question directly in the workspace; answers are appended to the source text, the brief re-analyses, and completeness rises across Round 2/3 iterations with preserved decision history.
3. **PDF export and version history** — formatted, proposal-ready PDF output plus a timeline of brief versions showing which assumptions were locked and which questions were answered.
