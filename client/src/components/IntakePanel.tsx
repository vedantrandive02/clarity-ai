import { AlertTriangle, Lock, Sparkles, Wand2 } from 'lucide-react';
import { SAMPLES, wordCount } from '@shared';

interface Props {
  input: string;
  activeInput: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
}

export default function IntakePanel({ input, activeInput, onChange, onAnalyze }: Props) {
  const stale = Boolean(activeInput) && input.trim() !== activeInput.trim();
  const words = wordCount(input);

  return (
    <section className="card flex flex-col gap-4 p-5 lg:h-[calc(100vh-8.5rem)] lg:overflow-y-auto scroll-thin" aria-label="Request intake">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">1. Raw client request</h2>
          <p className="mt-1 text-sm text-slate-400">Paste a WhatsApp message, email, transcript or one-liner.</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
          <Lock className="h-3 w-3" /> Local only
        </span>
      </div>

      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Try a sample</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLES.map(sample => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onChange(sample.text)}
              className="rounded-lg border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/60 hover:bg-slate-800 hover:text-white"
            >
              <Sparkles className="mr-1 inline h-3 w-3 text-sky-400" />
              {sample.title}
            </button>
          ))}
        </div>
      </div>

      <label htmlFor="raw-request" className="sr-only">Raw client request text</label>
      <textarea
        id="raw-request"
        value={input}
        onChange={e => onChange(e.target.value)}
        rows={14}
        placeholder="e.g. We need a modern looking website for our boutique, maybe with payments. Need it ASAP, budget around ₹40k..."
        className="min-h-[16rem] flex-1 resize-y rounded-xl border border-slate-700/80 bg-slate-950/70 p-4 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-sky-400/70 focus:outline-none"
      />

      {stale && (
        <div role="status" className="flex items-start gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>The brief below no longer matches your text. Re-run the analysis to refresh it.</span>
        </div>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-slate-400">{words} words · analysed in your browser</span>
        <button
          type="button"
          onClick={onAnalyze}
          disabled={!input.trim()}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Wand2 className="h-4 w-4" /> Analyze request
        </button>
      </div>
    </section>
  );
}
