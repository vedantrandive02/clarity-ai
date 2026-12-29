import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ArrowRight, BadgeCheck, Check, CheckCircle2, ClipboardCopy, Download,
  FileText, HelpCircle, Info, Lightbulb, MessageSquareQuote, Send,
  ShieldCheck, Sparkles, TriangleAlert
} from 'lucide-react';
import { DIMENSIONS, exportMarkdown, type AnalysisResult, type Priority, type Tone } from '@shared';
import { copyText, downloadMarkdown, questionsMessage, sectionMarkdown } from '../utils/brief';
import ScoreRing from './ScoreRing';

type Tab = 'overview' | 'confirmed' | 'missing' | 'questions' | 'assumptions';

interface Props {
  result: AnalysisResult;
  hasAnalyzed: boolean;
  onToggleAssumption: (id: string) => void;
  onClearAssumptions: () => void;
  onNotify: (message: string) => void;
  onTrySample: () => void;
}

const READY_STYLE: Record<Tone, { color: string; bg: string; border: string }> = {
  green: { color: 'var(--ok)', bg: 'var(--ok-soft)', border: 'var(--ok-line)' },
  amber: { color: 'var(--warn)', bg: 'var(--warn-soft)', border: 'var(--warn-line)' },
  blue: { color: 'var(--info)', bg: 'var(--info-soft)', border: 'var(--info-line)' },
  red: { color: 'var(--danger)', bg: 'var(--danger-soft)', border: 'var(--danger-line)' }
};

const PRIORITY_STYLE: Record<Priority, { color: string; bg: string }> = {
  high: { color: 'var(--danger)', bg: 'var(--danger-soft)' },
  medium: { color: 'var(--warn)', bg: 'var(--warn-soft)' },
  low: { color: 'var(--text-3)', bg: 'var(--surface-3)' }
};

const STATUS_STYLE = {
  confirmed: { color: 'var(--ok)', bg: 'var(--ok-soft)', border: 'var(--ok-line)' },
  locked: { color: 'var(--violet)', bg: 'var(--violet-soft)', border: 'var(--violet-line)' },
  missing: { color: 'var(--warn)', bg: 'var(--warn-soft)', border: 'var(--warn-line)' }
} as const;

export default function BriefPanel({
  result, hasAnalyzed, onToggleAssumption, onClearAssumptions, onNotify, onTrySample
}: Props) {
  const [tab, setTab] = useState<Tab>('overview');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const locked = useMemo(() => new Set(result.lockedAssumptions.map(a => a.id)), [result.lockedAssumptions]);

  useEffect(() => {
    if (!hasAnalyzed) setTab('overview');
  }, [hasAnalyzed]);

  async function copy(key: string, text: string, label: string) {
    if (await copyText(text)) {
      setCopiedKey(key);
      onNotify(`${label} copied to clipboard`);
      setTimeout(() => setCopiedKey(prev => prev === key ? null : prev), 1800);
    } else {
      onNotify('Clipboard unavailable — try the Markdown download');
    }
  }

  const coverage = useMemo(() => {
    const confirmed = new Set(result.confirmed.map(c => c.dimension));
    return DIMENSIONS.map(d => ({
      ...d,
      status: confirmed.has(d.id)
        ? 'confirmed' as const
        : locked.has(`assume_${d.id}`)
          ? 'locked' as const
          : 'missing' as const
    }));
  }, [result.confirmed, locked]);

  const ready = READY_STYLE[result.readiness.tone];

  if (!hasAnalyzed) {
    return (
      <section className="panel flex min-h-[540px] flex-col items-center justify-center p-8 text-center" aria-label="Project brief">
        <div className="relative mb-6 flex h-24 w-24 items-center justify-center rounded-3xl border" style={{ borderColor: 'var(--brand-soft)', background: 'var(--brand-soft)' }}>
          <div className="absolute inset-2 rounded-2xl border border-dashed" style={{ borderColor: 'var(--line-strong)' }} />
          <FileText className="h-9 w-9" style={{ color: 'var(--brand)' }} />
        </div>
        <p className="eyebrow">Step 02 · Output</p>
        <h2 className="mt-2 max-w-md text-2xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
          See what&apos;s actually clear
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
          Clarity AI turns a messy request into four separated views: confirmed facts with quotes, missing details,
          prioritised questions, and optional assumptions — nothing invented silently.
        </p>
        <div className="mt-6 grid w-full max-w-lg gap-2 sm:grid-cols-2">
          {[
            ['Confirmed', 'Every item cites your words'],
            ['Missing', 'All 12 dimensions checked'],
            ['Questions', 'Ordered by priority'],
            ['Assumptions', 'Explicitly locked by you']
          ].map(([title, desc]) => (
            <div key={title} className="panel-soft p-3 text-left">
              <p className="text-xs font-bold" style={{ color: 'var(--text)' }}>{title}</p>
              <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-3)' }}>{desc}</p>
            </div>
          ))}
        </div>
        <button type="button" onClick={onTrySample} className="btn btn-primary mt-7">
          <Sparkles className="h-4 w-4" /> Try a sample request
        </button>
      </section>
    );
  }

  const tabs: Array<{ id: Tab; label: string; count?: string | number; icon: typeof FileText }> = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'confirmed', label: 'Confirmed', count: result.confirmed.length, icon: CheckCircle2 },
    { id: 'missing', label: 'Missing', count: result.missing.length, icon: HelpCircle },
    { id: 'questions', label: 'Questions', count: result.questions.length, icon: Lightbulb },
    { id: 'assumptions', label: 'Assumptions', count: `${result.lockedAssumptions.length}/${result.assumptions.length}`, icon: ShieldCheck }
  ];

  return (
    <section className="flex flex-col gap-4" aria-label="Project brief">
      {/* Score + actions */}
      <div className="panel p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow">Step 02 · Output</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>Brief &amp; readiness</h2>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-2)' }}>
              Every confirmed item links back to the client&apos;s words.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => copy('brief', exportMarkdown(result), 'Full brief')} className="btn">
              {copiedKey === 'brief' ? <Check className="h-3.5 w-3.5" style={{ color: 'var(--ok)' }} /> : <ClipboardCopy className="h-3.5 w-3.5" />}
              Copy brief
            </button>
            <button type="button" onClick={() => { downloadMarkdown(result); onNotify('Markdown brief downloaded'); }} className="btn">
              <Download className="h-3.5 w-3.5" /> .md
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-5">
          <ScoreRing percentage={result.completeness.percentage} />
          <div className="min-w-[160px] flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="pill" style={{ color: ready.color, background: ready.bg, borderColor: ready.border }}>
                <BadgeCheck className="h-3.5 w-3.5" /> {result.readiness.label}
              </span>
              <span className="text-[11px]" style={{ color: 'var(--text-3)' }}>
                {result.completeness.covered} of {result.completeness.total} dimensions covered
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ background: 'var(--surface-3)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${result.completeness.percentage}%`,
                  background: 'linear-gradient(90deg, var(--brand), var(--ok))'
                }}
              />
            </div>
            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed" style={{ color: 'var(--text-3)' }}>
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {result.completeness.formula}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatTile label="Confirmed" value={result.stats.confirmedCount} color="var(--ok)" onClick={() => setTab('confirmed')} />
          <StatTile label="Open" value={result.stats.missingCount} color="var(--warn)" onClick={() => setTab('missing')} />
          <StatTile label="Locked" value={result.lockedAssumptions.length} color="var(--violet)" onClick={() => setTab('assumptions')} />
          <StatTile label="Vague" value={result.stats.vagueCount} color="var(--danger)" onClick={() => setTab('overview')} />
        </div>
      </div>

      {/* 12-dimension coverage map */}
      <div className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">Coverage map</p>
            <h3 className="mt-0.5 text-sm font-bold" style={{ color: 'var(--text)' }}>All 12 dimensions at a glance</h3>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px]" style={{ color: 'var(--text-3)' }}>
            <Legend color="var(--ok)" label="Confirmed" />
            <Legend color="var(--violet)" label="Assumed" />
            <Legend color="var(--warn)" label="Missing" />
          </div>
        </div>
        <div className="mt-3.5 grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-6">
          {coverage.map((d, index) => {
            const s = STATUS_STYLE[d.status];
            return (
              <button
                key={d.id}
                type="button"
                title={`${d.label} — ${d.status}`}
                onClick={() => setTab(d.status === 'confirmed' ? 'confirmed' : d.status === 'locked' ? 'assumptions' : 'missing')}
                className="flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition hover:-translate-y-0.5"
                style={{ borderColor: s.border, background: s.bg }}
              >
                <span className="text-[10px] font-bold tabular-nums" style={{ color: s.color }}>{String(index + 1).padStart(2, '0')}</span>
                <span className="truncate text-[11px] font-semibold" style={{ color: 'var(--text)' }}>{d.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="panel overflow-hidden">
        <div
          role="tablist"
          aria-label="Brief views"
          className="scroll-thin flex gap-1 overflow-x-auto border-b p-2.5"
          style={{ borderColor: 'var(--line)' }}
        >
          {tabs.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className="tab"
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
                {t.count !== undefined && (
                  <span className="rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums" style={{ background: 'var(--surface-3)', color: 'var(--text-2)' }}>
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="animate-rise p-5" key={tab} role="tabpanel">
          {tab === 'overview' && (
            <div className="flex flex-col gap-4">
              <VagueCallout result={result} />

              <div className="panel-soft p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                      <Send className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Next best action</h3>
                      <p className="text-[11px]" style={{ color: 'var(--text-3)' }}>The highest-priority questions to send the client right now</p>
                    </div>
                  </div>
                  {result.questions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => copy('questions-msg', questionsMessage(result), 'Question message')}
                      className="btn"
                    >
                      {copiedKey === 'questions-msg' ? <Check className="h-3.5 w-3.5" style={{ color: 'var(--ok)' }} /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                      Copy message
                    </button>
                  )}
                </div>
                {result.questions.length ? (
                  <ol className="mt-3.5 space-y-2">
                    {result.questions.slice(0, 3).map(q => (
                      <li key={`${q.dimension}-${q.order}`} className="flex items-start gap-2.5 rounded-lg border px-3 py-2.5" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                          {q.order}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-medium" style={{ color: 'var(--text)' }}>{q.question}</p>
                          <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-3)' }}>{q.label}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-3 text-xs" style={{ color: 'var(--ok)' }}>No open questions — this request is ready to scope.</p>
                )}
                {result.questions.length > 3 && (
                  <button type="button" onClick={() => setTab('questions')} className="btn mt-3 border-transparent! bg-transparent! px-1.5!">
                    View all {result.questions.length} questions <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  ['01', 'Evidence first', 'Confirmed values quote the exact client sentence.'],
                  ['02', 'No silent guesses', 'Defaults are suggestions until you lock them.'],
                  ['03', 'Explainable score', 'Score = confirmed + locked assumptions ÷ 12.']
                ].map(([num, title, desc]) => (
                  <div key={num} className="panel-soft p-3.5">
                    <span className="eyebrow">{num}</span>
                    <p className="mt-1 text-xs font-bold" style={{ color: 'var(--text)' }}>{title}</p>
                    <p className="mt-1 text-[11px] leading-relaxed" style={{ color: 'var(--text-3)' }}>{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'confirmed' && (
            <ViewHeader
              icon={<CheckCircle2 className="h-4 w-4" style={{ color: 'var(--ok)' }} />}
              title="Confirmed requirements"
              subtitle="Directly supported by the client's own words."
              count={result.confirmed.length}
              onCopy={() => copy('confirmed', sectionMarkdown(result, 'confirmed'), 'Confirmed section')}
              copied={copiedKey === 'confirmed'}
            />
          )}
          {tab === 'confirmed' && (
            result.confirmed.length ? (
              <ul className="mt-4 space-y-2.5">
                {result.confirmed.map(c => (
                  <li key={c.dimension} className="panel-soft p-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ok)' }}>{c.label}</span>
                      {c.inferred && (
                        <span className="pill rounded-md! py-0.5! text-[10px]!" style={{ background: 'var(--info-soft)', borderColor: 'var(--info-line)', color: 'var(--info)' }}>
                          Inferred
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-[13.5px] font-medium" style={{ color: 'var(--text)' }}>{c.value}</p>
                    <p className="quote-block">
                      <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: 'var(--ok)' }} />
                      <span>&ldquo;{c.quote}&rdquo;{c.inferenceNote && <span className="ml-1.5 not-italic" style={{ color: 'var(--info)' }}>({c.inferenceNote})</span>}</span>
                    </p>
                  </li>
                ))}
              </ul>
            ) : <EmptyState text="Nothing confirmed yet — the request needs more concrete details." />
          )}

          {tab === 'missing' && (
            <ViewHeader
              icon={<HelpCircle className="h-4 w-4" style={{ color: 'var(--warn)' }} />}
              title="Missing details"
              subtitle="Dimensions that still need an answer or an explicit assumption."
              count={result.missing.length}
              onCopy={() => copy('missing', sectionMarkdown(result, 'missing'), 'Missing section')}
              copied={copiedKey === 'missing'}
            />
          )}
          {tab === 'missing' && (
            result.missing.length ? (
              <ul className="mt-4 space-y-2.5">
                {result.missing.map(m => {
                  const p = PRIORITY_STYLE[m.priority];
                  return (
                    <li key={m.dimension} className="panel-soft p-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[12px] font-bold" style={{ color: 'var(--text)' }}>{m.label}</span>
                        <span className="pill rounded-md! py-0.5! text-[10px]! uppercase" style={{ color: p.color, background: p.bg, borderColor: 'transparent' }}>
                          {m.priority}
                        </span>
                        {locked.has(`assume_${m.dimension}`) && (
                          <span className="pill rounded-md! py-0.5! text-[10px]!" style={{ color: 'var(--violet)', background: 'var(--violet-soft)', borderColor: 'var(--violet-line)' }}>
                            assumption locked
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-[13px]" style={{ color: 'var(--text)' }}>{m.question}</p>
                      <p className="mt-1 text-[11.5px] leading-relaxed" style={{ color: 'var(--text-3)' }}>
                        {m.tentativeQuote ? (
                          <><span style={{ color: 'var(--warn)' }}>Tentative:</span> &ldquo;{m.tentativeQuote}&rdquo; — {m.reason}</>
                        ) : m.whyItMatters}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : <EmptyState text="All 12 dimensions have a confirmed value or a locked assumption." />
          )}

          {tab === 'questions' && (
            <ViewHeader
              icon={<Lightbulb className="h-4 w-4" style={{ color: 'var(--brand)' }} />}
              title="Questions for the client"
              subtitle="Prioritised so you can send one short, professional message."
              count={result.questions.length}
              onCopy={() => copy('questions', questionsMessage(result), 'Question message')}
              copied={copiedKey === 'questions'}
            />
          )}
          {tab === 'questions' && (
            result.questions.length ? (
              <ol className="mt-4 space-y-2.5">
                {result.questions.map(q => {
                  const p = PRIORITY_STYLE[q.priority];
                  return (
                    <li key={`${q.dimension}-${q.order}`} className="panel-soft flex items-start gap-3 p-3.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: 'var(--brand-soft)', color: 'var(--brand)' }}>
                        {q.order}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[13px] font-semibold" style={{ color: 'var(--text)' }}>{q.question}</p>
                          <span className="pill rounded-md! py-0.5! text-[10px]! uppercase" style={{ color: p.color, background: p.bg, borderColor: 'transparent' }}>
                            {q.priority}
                          </span>
                        </div>
                        <p className="mt-1 text-[11.5px] leading-relaxed" style={{ color: 'var(--text-3)' }}>{q.context}</p>
                      </div>
                      <button
                        type="button"
                        title="Copy this question"
                        onClick={() => copy(`q-${q.order}`, q.question, `Question ${q.order}`)}
                        className="btn p-1.5!"
                      >
                        {copiedKey === `q-${q.order}` ? <Check className="h-3.5 w-3.5" style={{ color: 'var(--ok)' }} /> : <ClipboardCopy className="h-3.5 w-3.5" />}
                      </button>
                    </li>
                  );
                })}
              </ol>
            ) : <EmptyState text="No open questions — this request is ready to scope." />
          )}

          {tab === 'assumptions' && (
            <div>
              <ViewHeader
                icon={<ShieldCheck className="h-4 w-4" style={{ color: 'var(--violet)' }} />}
                title="Suggested assumptions"
                subtitle="Tick only the defaults you accept. Locked assumptions stay distinct from client-stated facts."
                count={`${result.lockedAssumptions.length}/${result.assumptions.length}`}
                onCopy={() => copy('assumptions', sectionMarkdown(result, 'assumptions'), 'Locked assumptions')}
                copied={copiedKey === 'assumptions'}
              />
              {result.lockedAssumptions.length > 0 && (
                <div className="mt-3 flex items-center justify-between rounded-lg border px-3.5 py-2 text-[11px]" style={{ borderColor: 'var(--violet-line)', background: 'var(--violet-soft)', color: 'var(--violet)' }}>
                  <span>{result.lockedAssumptions.length} assumption(s) locked and included in the readiness score.</span>
                  <button type="button" onClick={onClearAssumptions} className="font-bold underline underline-offset-2">
                    Reset all
                  </button>
                </div>
              )}
              <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
                {result.assumptions.map(a => {
                  const isLocked = locked.has(a.id);
                  return (
                    <label
                      key={a.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 transition"
                      style={{
                        borderColor: isLocked ? 'var(--violet-line)' : 'var(--line)',
                        background: isLocked ? 'var(--violet-soft)' : 'var(--surface-2)'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={isLocked}
                        onChange={() => onToggleAssumption(a.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-violet-500"
                      />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--text)' }}>
                          {a.label}
                          {isLocked && <BadgeCheck className="h-3.5 w-3.5" style={{ color: 'var(--violet)' }} />}
                        </span>
                        <span className="mt-1 block text-[12px] leading-relaxed" style={{ color: 'var(--text-2)' }}>{a.value}</span>
                        <span className="mt-1 block text-[11px] leading-relaxed" style={{ color: 'var(--text-3)' }}>{a.rationale}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function StatTile({ label, value, color, onClick }: { label: string; value: number; color: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="panel-soft flex items-center justify-between px-3.5 py-2.5 text-left transition hover:-translate-y-0.5">
      <span className="text-[11px] font-medium" style={{ color: 'var(--text-3)' }}>{label}</span>
      <span className="text-lg font-extrabold tabular-nums" style={{ color }}>{value}</span>
    </button>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function ViewHeader({ icon, title, subtitle, count, onCopy, copied }: {
  icon: ReactNode; title: string; subtitle: string; count: number | string;
  onCopy: () => void; copied: boolean;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5">{icon}</span>
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--text)' }}>
            {title}
            <span className="rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums" style={{ background: 'var(--surface-3)', color: 'var(--text-2)' }}>
              {count}
            </span>
          </h3>
          <p className="mt-0.5 text-[11.5px]" style={{ color: 'var(--text-3)' }}>{subtitle}</p>
        </div>
      </div>
      <button type="button" onClick={onCopy} className="btn">
        {copied ? <Check className="h-3.5 w-3.5" style={{ color: 'var(--ok)' }} /> : <ClipboardCopy className="h-3.5 w-3.5" />}
        Copy section
      </button>
    </div>
  );
}

function VagueCallout({ result }: { result: AnalysisResult }) {
  if (!result.vaguePhrases.length) return null;
  return (
    <div className="rounded-xl border p-4" style={{ borderColor: 'var(--warn-line)', background: 'var(--warn-soft)' }}>
      <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--warn)' }}>
        <TriangleAlert className="h-4 w-4" /> Vague language detected ({result.vaguePhrases.length})
      </h3>
      <p className="mt-0.5 text-[11px]" style={{ color: 'var(--text-3)' }}>
        These words hide scope — here&apos;s what to ask instead.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {result.vaguePhrases.map((v, i) => (
          <div key={`${v.phrase}-${i}`} className="rounded-lg border px-3 py-2" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
            <span className="text-xs font-bold" style={{ color: 'var(--warn)' }}>&ldquo;{v.phrase}&rdquo;</span>
            <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: 'var(--text-2)' }}>{v.suggestion}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl border border-dashed p-5 text-center text-xs" style={{ borderColor: 'var(--line-strong)', color: 'var(--text-3)' }}>
      {text}
    </p>
  );
}
