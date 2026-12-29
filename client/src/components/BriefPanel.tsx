import { useState } from 'react';
import {
  Check, CheckCircle2, ClipboardCopy, Download, HelpCircle,
  Info, Lightbulb, MessageSquareQuote, ShieldCheck, TriangleAlert
} from 'lucide-react';
import { exportMarkdown, type AnalysisResult } from '@shared';
import { copyText, downloadMarkdown, questionsMessage, sectionMarkdown } from '../utils/brief';

interface Props {
  result: AnalysisResult;
  onToggleAssumption: (id: string) => void;
}

const TONE: Record<string, string> = {
  red: 'border-rose-400/30 bg-rose-400/10 text-rose-300',
  amber: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
  blue: 'border-sky-400/30 bg-sky-400/10 text-sky-300',
  green: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
};

const PRIORITY: Record<string, string> = {
  high: 'bg-rose-400/15 text-rose-300',
  medium: 'bg-amber-400/15 text-amber-300',
  low: 'bg-slate-400/15 text-slate-300'
};

export default function BriefPanel({ result, onToggleAssumption }: Props) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const locked = new Set(result.lockedAssumptions.map(a => a.id));

  async function copy(key: string, text: string) {
    if (await copyText(text)) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    }
  }

  return (
    <section className="flex flex-col gap-5 lg:h-[calc(100vh-8.5rem)] lg:overflow-y-auto scroll-thin lg:pr-1" aria-label="Project brief">
      {/* Score & readiness */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">2. Brief &amp; readiness</h2>
            <p className="mt-1 text-xs text-slate-400">Every confirmed item links back to the client&apos;s words.</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => copy('brief', exportMarkdown(result))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
            >
              {copiedKey === 'brief' ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
              Copy brief
            </button>
            <button
              type="button"
              onClick={() => downloadMarkdown(result)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50"
            >
              <Download className="h-3.5 w-3.5" /> Markdown
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold tracking-tight text-white">{result.completeness.percentage}%</span>
            <span className="text-sm text-slate-400">complete</span>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${TONE[result.readiness.tone]}`}>
            {result.readiness.label}
          </span>
          <div className="ml-auto flex gap-4 text-xs text-slate-400">
            <span>{result.stats.words} words</span>
            <span>{result.stats.sentences} sentences</span>
            <span className="text-emerald-300">{result.stats.confirmedCount} confirmed</span>
            <span className="text-amber-300">{result.stats.missingCount} open</span>
          </div>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${result.completeness.percentage}%` }}
          />
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-400">
          <Info className="h-3.5 w-3.5 shrink-0" /> {result.completeness.formula}
        </p>
      </div>

      {/* Vague language callout */}
      {result.vaguePhrases.length > 0 && (
        <div className="card border-amber-400/25 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <TriangleAlert className="h-4 w-4" /> Vague language detected ({result.vaguePhrases.length})
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {result.vaguePhrases.map((v, i) => (
              <span key={`${v.phrase}-${i}`} title={v.suggestion} className="rounded-md border border-amber-400/25 bg-amber-400/10 px-2 py-1 text-xs text-amber-200">
                &ldquo;{v.phrase}&rdquo; <span className="text-amber-300/70">· {v.suggestion}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Confirmed requirements */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> Confirmed requirements ({result.confirmed.length})
          </h3>
          <CopyButton label="confirmed" active={copiedKey} onClick={() => copy('confirmed', sectionMarkdown(result, 'confirmed'))} />
        </div>
        {result.confirmed.length ? (
          <ul className="mt-3 space-y-2.5">
            {result.confirmed.map(c => (
              <li key={c.dimension} className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.04] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-emerald-300/90">{c.label}</span>
                  {c.inferred && (
                    <span className="rounded bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">INFERRED</span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-100">{c.value}</p>
                <p className="mt-1.5 flex items-start gap-1 text-xs italic text-slate-400">
                  <MessageSquareQuote className="mt-0.5 h-3 w-3 shrink-0" /> &ldquo;{c.quote}&rdquo;
                  {c.inferenceNote && <span className="ml-1 not-italic text-sky-300/80">({c.inferenceNote})</span>}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState text="Nothing confirmed yet — the request needs more concrete details." />
        )}
      </div>

      {/* Missing details */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <HelpCircle className="h-4 w-4" /> Missing details ({result.missing.length})
          </h3>
          <CopyButton label="missing" active={copiedKey} onClick={() => copy('missing', sectionMarkdown(result, 'missing'))} />
        </div>
        {result.missing.length ? (
          <ul className="mt-3 space-y-2">
            {result.missing.map(m => (
              <li key={m.dimension} className="rounded-lg border border-amber-400/15 bg-amber-400/[0.03] p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-amber-200">{m.label}</span>
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${PRIORITY[m.priority]}`}>{m.priority}</span>
                  {locked.has(`assume_${m.dimension}`) && <span className="text-[10px] text-emerald-300">assumption locked</span>}
                </div>
                <p className="mt-1 text-sm text-slate-200">{m.question}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {m.tentativeQuote ? (
                    <><span className="text-amber-300/90">Tentative:</span> &ldquo;{m.tentativeQuote}&rdquo; — {m.reason}</>
                  ) : m.whyItMatters}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState text="All 12 dimensions have a confirmed value or a locked assumption." />
        )}
      </div>

      {/* Suggested assumptions */}
      <div className="card p-5">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-sky-300">
          <ShieldCheck className="h-4 w-4" /> Lock suggested assumptions ({result.lockedAssumptions.length}/{result.assumptions.length})
        </h3>
        <p className="mt-1 text-xs text-slate-400">Tick only the defaults you accept. Locked assumptions stay visually distinct from client-stated facts.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {result.assumptions.map(a => {
            const isLocked = locked.has(a.id);
            return (
              <label key={a.id} className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-xs transition ${isLocked ? 'border-sky-400/50 bg-sky-400/10' : 'border-slate-700/60 bg-slate-900/40 hover:border-slate-600'}`}>
                <input
                  type="checkbox"
                  checked={isLocked}
                  onChange={() => onToggleAssumption(a.id)}
                  className="mt-0.5 h-4 w-4 accent-sky-400"
                />
                <span>
                  <span className="font-semibold text-slate-100">{a.label}</span>
                  <span className="mt-0.5 block text-slate-300">{a.value}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">{a.rationale}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Prioritised client questions */}
      <div className="card p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <Lightbulb className="h-4 w-4 text-sky-400" /> Questions for the client ({result.questions.length})
          </h3>
          <CopyButton label="questions" active={copiedKey} onClick={() => copy('questions', questionsMessage(result))} />
        </div>
        {result.questions.length ? (
          <ol className="mt-3 space-y-2">
            {result.questions.map(q => (
              <li key={`${q.dimension}-${q.order}`} className="flex items-start gap-3 rounded-lg border border-slate-700/50 bg-slate-900/40 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold text-sky-300">{q.order}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm text-slate-100">{q.question}</p>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${PRIORITY[q.priority]}`}>{q.priority}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{q.context}</p>
                </div>
                <button
                  type="button"
                  title="Copy this question"
                  onClick={() => copy(`q-${q.order}`, q.question)}
                  className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  {copiedKey === `q-${q.order}` ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState text="No open questions — this request is ready to scope." />
        )}
      </div>
    </section>
  );
}

function CopyButton({ label, active, onClick }: { label: string; active: string | null; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-md border border-slate-700/70 px-2 py-1 text-[11px] font-medium text-slate-300 hover:border-sky-400/50 hover:text-white"
    >
      {active === label ? <Check className="h-3 w-3 text-emerald-400" /> : <ClipboardCopy className="h-3 w-3" />}
      Copy section
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="mt-3 rounded-lg border border-dashed border-slate-700/70 p-4 text-center text-xs text-slate-400">{text}</p>;
}
