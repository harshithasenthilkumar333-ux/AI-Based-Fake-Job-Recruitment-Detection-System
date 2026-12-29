import { AlertTriangle, Info, ShieldAlert } from 'lucide-react';
import type { DetectedSignal, SeverityLevel } from '../types/analysis';

interface SignalCardProps {
  signal: DetectedSignal;
}

const SEVERITY_META: Record<
  SeverityLevel,
  {
    label: string;
    badgeClass: string;
    borderClass: string;
    iconBgClass: string;
    Icon: typeof Info;
  }
> = {
  high: {
    label: 'High concern',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-800',
    borderClass: 'border-l-rose-500',
    iconBgClass: 'bg-rose-50 text-rose-700',
    Icon: ShieldAlert,
  },
  medium: {
    label: 'Medium concern',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-900',
    borderClass: 'border-l-amber-500',
    iconBgClass: 'bg-amber-50 text-amber-700',
    Icon: AlertTriangle,
  },
  low: {
    label: 'Context cue',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-800',
    borderClass: 'border-l-sky-500',
    iconBgClass: 'bg-sky-50 text-sky-700',
    Icon: Info,
  },
};

export function SignalCard({ signal }: SignalCardProps) {
  const meta = SEVERITY_META[signal.severity];
  const Icon = meta.Icon;

  return (
    <article
      className={`rounded-xl border border-slate-200 border-l-4 bg-white p-4 shadow-xs ${meta.borderClass}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5">
          <span
            className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${meta.iconBgClass}`}
            aria-hidden="true"
          >
            <Icon className="h-4 w-4" />
          </span>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">{signal.title}</h4>
            <p className="text-xs text-slate-500">{signal.category}</p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 self-start rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
        >
          {meta.label}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-700">{signal.explanation}</p>

      {signal.evidence.length > 0 && (
        <div className="mt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Cues matched in text
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {signal.evidence.map((snippet, index) => (
              <li
                key={`${signal.id}-ev-${index}`}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
              >
                “{snippet}”
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
        <span className="font-semibold text-slate-700">Context note: </span>
        {signal.context_note}
      </p>
    </article>
  );
}

