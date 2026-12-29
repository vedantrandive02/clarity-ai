import { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { analyze } from '@shared';
import IntakePanel from './components/IntakePanel';
import BriefPanel from './components/BriefPanel';

export default function App() {
  const [input, setInput] = useState('');
  const [activeInput, setActiveInput] = useState('');
  const [lockedIds, setLockedIds] = useState<string[]>([]);

  const result = useMemo(() => analyze(activeInput, lockedIds), [activeInput, lockedIds]);

  function handleAnalyze() {
    if (!input.trim()) return;
    setActiveInput(input);
    // Locked assumption IDs are kept only when their dimension is still missing
    // in the newly analysed request, so stale locks never leak into a new brief.
    const next = analyze(input, []);
    const valid = new Set(next.assumptions.map(a => a.id));
    setLockedIds(prev => prev.filter(id => valid.has(id)));
  }

  function toggleAssumption(id: string) {
    setLockedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-5 px-4 py-5 lg:px-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 text-slate-950 shadow-lg shadow-sky-500/20">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">Clarity AI</h1>
            <p className="text-xs text-slate-400">From vague requests to clear project briefs · Team Blue Lock</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="rounded-full border border-slate-700/70 bg-slate-900/60 px-3 py-1">12 dimensions</span>
          <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-emerald-300">Private by default · no server calls</span>
        </div>
      </header>

      <main className="grid gap-5 lg:grid-cols-[minmax(340px,0.9fr)_minmax(0,1.4fr)]">
        <IntakePanel
          input={input}
          activeInput={activeInput}
          onChange={setInput}
          onAnalyze={handleAnalyze}
        />
        <BriefPanel result={result} onToggleAssumption={toggleAssumption} />
      </main>

      <footer className="pb-2 text-center text-[11px] text-slate-500">
        Deterministic, evidence-first analysis. Confirmed items come from your words; assumptions are never silently promoted to facts.
      </footer>
    </div>
  );
}
