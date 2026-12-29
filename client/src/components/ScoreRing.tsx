import { useId } from 'react';

interface Props {
  percentage: number;
}

export default function ScoreRing({ percentage }: Props) {
  const id = useId().replace(/:/g, '');
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative h-[116px] w-[116px] shrink-0" role="img" aria-label={`${clamped}% complete`}>
      <svg viewBox="0 0 116 116" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id={`ring-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--brand)" />
            <stop offset="100%" stopColor="var(--ok)" />
          </linearGradient>
        </defs>
        <circle cx="58" cy="58" r={radius} fill="none" className="ring-track" strokeWidth="8" />
        <circle
          cx="58"
          cy="58"
          r={radius}
          fill="none"
          stroke={`url(#ring-${id})`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="ring-fill"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[1.75rem] font-extrabold leading-none tracking-tight" style={{ color: 'var(--text)' }}>
          {clamped}<span className="text-base font-semibold">%</span>
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-widest" style={{ color: 'var(--text-3)' }}>
          complete
        </span>
      </div>
    </div>
  );
}
