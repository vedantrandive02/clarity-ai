import { AlertTriangle, ArrowRight, Keyboard, Lock, Sparkles, Trash2, Wand2 } from 'lucide-react';
import { SAMPLES, wordCount } from '@shared';

interface Props {
  input: string;
  activeInput: string;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  onSelectSample: (text: string) => void;
  onClear: () => void;
}

const SAMPLE_HINTS: Record<string, string> = {
  whatsapp: 'Messy voice-note transcript',
  email: 'Detailed founder email',
  'one-liner': 'Barely-there idea',
  agency: 'Mixed certainty inquiry'
};

export default function IntakePanel({ input, activeInput, onChange, onAnalyze, onSelectSample, onClear }: Props) {
  const stale = Boolean(activeInput) && input.trim() !== activeInput.trim();
  const words = wordCount(input);
  const chars = input.length;

  return (
    <section className="panel flex flex-col gap-5 p-5 sm:p-6 lg:sticky lg:top-[5.75rem]" aria-label="Request intake">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Step 01 · Input</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>Raw client request</h2>
          <p className="mt-1 text-[13px] leading-relaxed" style={{ color: 'var(--text-2)' }}>
            Paste a WhatsApp message, email, transcript or one-liner.
          </p>
        </div>
        <span className="pill shrink-0" style={{ borderColor: 'var(--ok-line)', background: 'var(--ok-soft)', color: 'var(--ok)' }}>
          <Lock className="h-3 w-3" /> Local only
        </span>
      </div>

      <div>
        <div className="mb-2.5 flex items-center justify-between">
          <p className="eyebrow" style={{ color: 'var(--text-3)' }}>Try a sample</p>
          <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>One click to analyze</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {SAMPLES.map(sample => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onSelectSample(sample.text)}
              className="group flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition hover:-translate-y-0.5"
              style={{ borderColor: 'var(--line)', background: 'var(--surface-2)' }}
            >
              <span className="flex w-full items-center justify-between gap-1">
                <span className="flex items-center gap-1.5 text-[12px] font-semibold" style={{ color: 'var(--text)' }}>
                  <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--brand)' }} />
                  {sample.title}
                </span>
                <ArrowRight className="h-3 w-3 opacity-0 transition group-hover:opacity-100" style={{ color: 'var(--brand)' }} />
              </span>
              <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>{SAMPLE_HINTS[sample.id] ?? 'Sample brief'}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <label htmlFor="raw-request" className="text-xs font-semibold" style={{ color: 'var(--text-2)' }}>
            Request text
          </label>
          {input && (
            <button type="button" onClick={onClear} className="btn border-transparent! bg-transparent! px-1.5! py-1! text-[11px]!">
              <Trash2 className="h-3 w-3" /> Clear
            </button>
          )}
        </div>
        <textarea
          id="raw-request"
          value={input}
          onChange={e => onChange(e.target.value)}
          rows={12}
          spellCheck={false}
          placeholder="e.g. We need a modern looking website for our boutique, maybe with payments. Need it ASAP, budget around ₹40k..."
          className="field min-h-[15rem] w-full resize-y p-4 text-[13.5px] leading-relaxed"
        />
        <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--text-3)' }}>
          <span>{words} words · {chars} characters</span>
          <span className="inline-flex items-center gap-1">
            <Keyboard className="h-3 w-3" /> Ctrl/⌘ + Enter
          </span>
        </div>
      </div>

      {stale && (
        <div
          role="status"
          className="animate-rise flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-xs"
          style={{ borderColor: 'var(--warn-line)', background: 'var(--warn-soft)', color: 'var(--warn)' }}
        >
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            Your text changed — the brief below is out of date.
          </span>
          <button
            type="button"
            onClick={onAnalyze}
            className="font-bold underline underline-offset-2 hover:no-underline"
          >
            Refresh now
          </button>
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={!input.trim()}
          className="btn btn-primary w-full"
        >
          <Wand2 className="h-4 w-4" />
          {stale ? 'Re-analyze request' : 'Analyze request'}
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--text-3)' }}>
          <Lock className="mt-0.5 h-3 w-3 shrink-0" style={{ color: 'var(--ok)' }} />
          Analysis runs entirely in your browser. Your text is never uploaded, stored or logged.
        </p>
      </div>
    </section>
  );
}
