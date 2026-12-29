import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ExternalLink, Info, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { analyze, SAMPLES } from '@shared';
import IntakePanel from './components/IntakePanel';
import BriefPanel from './components/BriefPanel';

type Theme = 'dark' | 'light';

export default function App() {
  const [input, setInput] = useState('');
  const [activeInput, setActiveInput] = useState('');
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [theme, setTheme] = useState<Theme>(() => {
    try { return localStorage.getItem('clarity-theme') === 'light' ? 'light' : 'dark'; }
    catch { return 'dark'; }
  });
  const [showInfo, setShowInfo] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const result = useMemo(() => analyze(activeInput, lockedIds), [activeInput, lockedIds]);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    try { localStorage.setItem('clarity-theme', theme); } catch { /* storage unavailable */ }
  }, [theme]);

  const runAnalysis = useCallback((text?: string) => {
    const source = text ?? input;
    if (!source.trim()) return;
    const clean = source.trim();
    setInput(source);
    setActiveInput(clean);
    // Keep locked assumption IDs only when their dimension is still missing
    // in the newly analysed request, so stale locks never leak into a new brief.
    const next = analyze(clean, []);
    const valid = new Set(next.assumptions.map(a => a.id));
    setLockedIds(prev => prev.filter(id => valid.has(id)));
    notify('Analysis complete — all 12 dimensions checked');
  }, [input, notify]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        runAnalysis();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [runAnalysis]);

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
  }, []);

  function toggleAssumption(id: string) {
    setLockedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[1560px] flex-col gap-5 px-4 py-4 sm:px-6 sm:py-5">
      <header className="sticky top-0 z-30 -mx-4 border-b px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6" style={{ borderColor: 'var(--line)', background: 'color-mix(in srgb, var(--bg) 82%, transparent)' }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl shadow-lg"
              style={{ background: 'linear-gradient(135deg, var(--brand), var(--ok))', color: 'var(--brand-ink)' }}
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight" style={{ color: 'var(--text)' }}>Clarity AI</h1>
                <span className="pill py-0.5! text-[10px]!" style={{ borderColor: 'var(--brand-soft)', background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                  Team Blue Lock
                </span>
              </div>
              <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>From vague requests to clear project briefs</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="pill hidden md:inline-flex">12 dimensions · 4 separated views</span>
            <span className="pill" style={{ borderColor: 'var(--ok-line)', background: 'var(--ok-soft)', color: 'var(--ok)' }}>
              <CheckCircle2 className="h-3 w-3" /> Private by default
            </span>
            <button
              type="button"
              aria-label="How it works"
              aria-expanded={showInfo}
              onClick={() => setShowInfo(v => !v)}
              className="btn p-2!"
            >
              <Info className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
              className="btn p-2!"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <a
              href="https://github.com/vedantrandive02/clarity-ai"
              target="_blank"
              rel="noreferrer"
              className="btn p-2!"
              aria-label="View source on GitHub"
              title="View source on GitHub"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {showInfo && (
          <div className="animate-rise mt-3 flex flex-wrap items-start justify-between gap-3 rounded-xl border p-3.5 text-xs" style={{ borderColor: 'var(--line-strong)', background: 'var(--surface)' }}>
            <div className="flex flex-col gap-1.5 sm:flex-row sm:gap-6">
              <p className="max-w-md leading-relaxed" style={{ color: 'var(--text-2)' }}>
                Deterministic, evidence-first analysis. Confirmed facts always cite the client&apos;s exact words;
                suggested assumptions are never silently promoted to facts. Press <strong>Ctrl/⌘ + Enter</strong> to analyze.
              </p>
              <p className="max-w-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                Score = (confirmed + reviewer-locked assumptions) ÷ 12 dimensions. Runs 100% in your browser.
              </p>
            </div>
            <button type="button" onClick={() => setShowInfo(false)} className="btn p-1.5!" aria-label="Close info">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </header>

      <main className="grid flex-1 items-start gap-5 lg:grid-cols-[minmax(340px,0.88fr)_minmax(0,1.45fr)]">
        <IntakePanel
          input={input}
          activeInput={activeInput}
          onChange={setInput}
          onAnalyze={() => runAnalysis()}
          onSelectSample={text => runAnalysis(text)}
          onClear={() => { setInput(''); setActiveInput(''); setLockedIds([]); }}
        />
        <BriefPanel
          result={result}
          hasAnalyzed={Boolean(activeInput)}
          onToggleAssumption={toggleAssumption}
          onClearAssumptions={() => setLockedIds([])}
          onNotify={notify}
          onTrySample={() => runAnalysis(SAMPLES[0].text)}
        />
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-2 pb-2 text-[11px]" style={{ color: 'var(--text-3)' }}>
        <span>Deterministic, evidence-first analysis · no silent invention · explainable scoring</span>
        <span>We Code Coders Hackathon · Round 2</span>
      </footer>

      {toast && (
        <div
          role="status"
          className="toast-anim fixed bottom-5 left-1/2 z-50 flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold shadow-xl"
          style={{ borderColor: 'var(--ok-line)', background: 'var(--surface)', color: 'var(--text)' }}
        >
          <CheckCircle2 className="h-4 w-4" style={{ color: 'var(--ok)' }} />
          {toast}
        </div>
      )}
    </div>
  );
}
