# Clarity AI — From vague requests to clear project briefs

**Team Blue Lock · We Code Coders Hackathon**

**Live demo:** https://clarity-ai-kappa-six.vercel.app · **Repository:** https://github.com/vedantrandive02/clarity-ai

Clarity AI reads a messy client request and instantly separates what the client **actually confirmed**, what is **missing**, and the **exact questions to ask next** — so a builder can send a clear, honest brief instead of guessing.

> **Privacy by default:** analysis runs entirely in the browser. No accounts, no database, no analytics, and no client text leaves the machine. The included Express server hosts the built app and exposes an **opt-in** analysis API that is disabled unless `ENABLE_ANALYZE_API=true`.

## Features (F1–F12)

| ID | Feature |
|---|---|
| F1 | Multiline request intake, live word count, 4 one-click realistic samples |
| F2 | 12-dimension scan: deliverable, platform, features, audience, timeline, budget, design, content, integrations, success metrics, existing assets, maintenance |
| F3 | Confirmed requirements with dimension, quote evidence, and visible `INFERRED` badge |
| F4 | Missing details with "why it matters", priority, and the exact resolving question |
| F5 | Prioritised client questions — copy one, all questions, or a ready-to-send message |
| F6 | Suggested assumptions with one-tap lock; locked items exported separately from client facts |
| F7 | Vague-language detection (`modern`, `ASAP`, `maybe`, `simple`, `affordable`, …) with suggestions |
| F8 | Transparent completeness percentage, 4 readiness labels, and the visible scoring formula |
| F9 | Export: copy brief, copy a section, or download Markdown |
| F10 | Client-side by default — zero server calls for analysis |
| F11 | Stale-input warning when the text no longer matches the displayed brief |
| F12 | Responsive split-pane workspace with accessible focus states |

## Workflow

```
Raw request → sentence segmentation → 12-dimension lexical rules → certainty filter
→ tagged inference layer → vague-language detector → scoring → assumptions lock
→ copy-ready brief → client answers → re-analysis → ready-to-estimate brief
```

Every stage is a pure function of the input text in `shared/`, so results are reproducible, debuggable, and unit-testable.

## Technology and implementation

| Layer | Choice | Role |
|---|---|---|
| UI | React 19 + TypeScript 5.9 | Stateful split-pane workspace |
| Build | Vite 7 + Tailwind CSS 4 + lucide-react | Fast dev/build, accessible styling |
| Engine | Pure ES modules in `shared/` (+ `.d.ts` contract) | Shared by browser and Express; no build step needed |
| Server | Node 20+ / Express 4 | Serves production build, `/api/health`, opt-in `/api/analyze` |
| Tests | `node --test` | Deterministic engine test suite |
| CI | GitHub Actions | Cloud `npm ci`, tests, and production build |
| Hosting | Vercel (Express + SPA) | Public demo link |

### Why an Express server when the brief says "no backend"?
Analysis still runs **client-side by default** — the privacy claim is architectural, not just a policy. Express was added as a thin deployment/opportunity layer: it serves the production SPA on a single origin, exposes `/api/health` for uptime checks, and offers an **opt-in** `/api/analyze` endpoint for future integrations (Slack, email, CRM). It stores nothing and logs no request bodies. See [docs/SUBMISSION.md](docs/SUBMISSION.md) for the full explanation of changes to the original plan.

## Local development

Requirements: Node.js 20+ (no installers are bundled with this repo).

```bash
npm install
npm test            # deterministic engine tests
npm run dev         # Vite on :5173 + Express on :3000
npm run build       # production React build -> client/dist
npm start           # Express serves client/dist on :3000
```

Environment variables (see `.env.example`):

```env
PORT=3000
ENABLE_ANALYZE_API=false
```

## Deploy to Vercel

Import this repository in Vercel. `vercel.json` declares two services (`client` as Vite, `server` as Express) with top-level rewrites: `/api/(.*)` → `server` and `/(.*)` → `client`. The Express service serves `/api/health` and the opt-in `/api/analyze` endpoint.

## Repository layout

```
shared/    Pure analyzer engine, dimension rules, samples, tests, TS declarations
client/    React + Vite + TypeScript + Tailwind workspace
server/    Express app (static SPA + health + opt-in API)
api/       Vercel serverless entry
docs/      Submission notes and architecture
.github/   Cloud CI workflow
```

## License

MIT — see [LICENSE](LICENSE).
