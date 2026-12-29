import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze } from '../shared/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '../client/dist');
const apiEnabled = process.env.ENABLE_ANALYZE_API === 'true';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'clarity-ai',
    defaultAnalysisMode: 'client-side',
    analyzeApiEnabled: apiEnabled,
    privacy: 'No client request text is stored, logged, or sent anywhere by default.'
  });
});

// Opt-in only. The browser app never calls this endpoint unless explicitly enabled.
app.post('/api/analyze', (req, res) => {
  if (!apiEnabled) {
    return res.status(403).json({
      error: 'Analysis API is disabled. Set ENABLE_ANALYZE_API=true to enable it, or run analysis client-side.'
    });
  }
  const { input, lockedAssumptionIds } = req.body || {};
  if (typeof input !== 'string' || !input.trim()) {
    return res.status(400).json({ error: 'Field "input" must be a non-empty string.' });
  }
  return res.json(analyze(input, Array.isArray(lockedAssumptionIds) ? lockedAssumptionIds : []));
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
} else {
  app.get('/', (_req, res) => {
    res.type('text/plain').send('Clarity AI API is running. Build the client with `npm run build` to serve the web app here.');
  });
}

export default app;

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => console.log(`Clarity AI server listening on http://localhost:${port}`));
}
