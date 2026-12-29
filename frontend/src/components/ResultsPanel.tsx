import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  History,
  Info,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { AnalyzeResponse, RiskLevel } from '../types/analysis';
import { SignalCard } from './SignalCard';

interface ResultsPanelProps {
  result: AnalyzeResponse;
  sourceLabel?: string | null;
  excerptPreview?: string | null;
  defaultExpandDetails?: boolean;
}

const RISK_META: Record<
  RiskLevel,
  {
    badgeClass: string;
    panelClass: string;
    barClass: string;
    scoreColor: string;
    Icon: typeof ShieldCheck;
  }
> = {
  'Low risk': {
    badgeClass: 'border-teal-300 bg-teal-50 text-teal-900',
    panelClass: 'border-teal-200/80 bg-gradient-to-br from-teal-50/70 via-white to-sky-50/50',
    barClass: 'bg-teal-600',
    scoreColor: 'text-teal-800',
    Icon: ShieldCheck,
  },
  'Needs review': {
    badgeClass: 'border-amber-300 bg-amber-50 text-amber-950',
    panelClass: 'border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-slate-50',
    barClass: 'bg-amber-500',
    scoreColor: 'text-amber-800',
    Icon: AlertTriangle,
  },
  'High risk': {
    badgeClass: 'border-rose-300 bg-rose-50 text-rose-950',
    panelClass: 'border-rose-200/80 bg-gradient-to-br from-rose-50/70 via-white to-slate-50',
    barClass: 'bg-rose-600',
    scoreColor: 'text-rose-800',
    Icon: ShieldAlert,
  },
};

export function ResultsPanel({
  result,
  sourceLabel,
  excerptPreview,
  defaultExpandDetails = false,
}: ResultsPanelProps) {
  const meta = RISK_META[result.risk_level];
  const RiskIcon = meta.Icon;

  return (
    <section
      aria-labelledby="results-heading"
      aria-live="polite"
      className="animate-fade-slide-in space-y-5"
    >
      {/* Prominent screening disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-sm text-sky-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <p className="font-medium leading-snug">{result.disclaimer}</p>
      </div>

      {/* Main risk assessment summary */}
      <div className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${meta.panelClass}`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="results-heading" className="text-lg font-semibold text-slate-900">
                Screening assessment
              </h2>
              {sourceLabel && (
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  <History className="h-3 w-3" aria-hidden="true" />
                  {sourceLabel}
                </span>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-semibold ${meta.badgeClass}`}
              >
                <RiskIcon className="h-4 w-4" aria-hidden="true" />
                {result.risk_level}
              </span>
              <span className="text-xs text-slate-500">
                {result.signals.length === 0
                  ? 'No warning cues matched'
                  : `${result.signals.length} signal${result.signals.length === 1 ? '' : 's'} detected`}
              </span>
            </div>

            {excerptPreview && (
              <p className="mt-3 rounded-lg border border-slate-200/80 bg-white/80 px-3 py-2 text-xs text-slate-600">
                <span className="font-medium text-slate-700">Saved excerpt: </span>
                {excerptPreview}
              </p>
            )}
          </div>

          {/* Numeric score */}
          <div className="flex shrink-0 flex-row items-baseline gap-1.5 rounded-xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-col sm:items-center sm:gap-0">
            <span className={`text-3xl font-bold tabular-nums sm:text-4xl ${meta.scoreColor}`}>
              {result.risk_score}
            </span>
            <span className="text-xs font-medium text-slate-500">out of 100</span>
          </div>
        </div>

        {/* Accessible score bar */}
        <div className="mt-5">
          <div
            className="h-3 w-full overflow-hidden rounded-full bg-slate-200/80"
            role="meter"
            aria-label="Automated risk estimate score"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={result.risk_score}
            aria-valuetext={`${result.risk_score} out of 100, ${result.risk_level}`}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${meta.barClass}`}
              style={{ width: `${Math.max(4, result.risk_score)}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
            <span>0 · Low risk (0–29)</span>
            <span>Needs review (30–59)</span>
            <span>High risk (60–100)</span>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-800">{result.score_explanation}</p>
        <p className="mt-2 text-xs leading-relaxed text-slate-600">{result.context_reminder}</p>
      </div>

      {/* Detected signals */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">
            Detected signals ({result.signals.length})
          </h3>
          <span className="text-xs text-slate-500">Sorted by severity</span>
        </div>

        {result.signals.length === 0 ? (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-teal-200 bg-teal-50/60 p-4 text-sm text-teal-900">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" aria-hidden="true" />
            <div>
              <p className="font-medium">No common warning patterns were triggered</p>
              <p className="mt-1 text-xs leading-relaxed text-teal-800">
                Absence of warnings does not guarantee that a posting is legitimate. Always verify the
                employer directly through their official website before sharing personal information.
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {result.signals.map((signal) => (
              <SignalCard key={signal.id} signal={signal} />
            ))}
          </div>
        )}
      </div>

      {/* Practical next steps */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">Practical next steps</h3>
        </div>
        <ul className="mt-3 space-y-2.5">
          {result.next_steps.map((step, index) => (
            <li key={index} className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700">
              <span
                className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 text-xs font-semibold text-teal-800 border border-teal-200"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Method transparency breakdown */}
      <details
        open={defaultExpandDetails || undefined}
        className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-slate-900">
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-sky-700" aria-hidden="true" />
            How this screening estimate was calculated
          </span>
          <span className="text-xs font-medium text-teal-700 group-open:hidden">Show details</span>
          <span className="hidden text-xs font-medium text-teal-700 group-open:inline">Hide details</span>
        </summary>

        <div className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-600">
          <p className="text-sm text-slate-800">{result.model_insight.label}</p>
          <p>{result.model_insight.description}</p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Rule-based component
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                {result.model_insight.rule_score} / 100
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Sum of transparent signal weights, capped at 100.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Synthetic baseline pattern index
              </p>
              <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">
                {result.model_insight.ml_pattern_score !== null
                  ? `${result.model_insight.ml_pattern_score} / 100`
                  : 'Fallback (not used)'}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Text-similarity index only — not a verified chance of fraud.
              </p>
            </div>
          </div>

          <p className="rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
            {result.model_insight.note}
          </p>
        </div>
      </details>
    </section>
  );
}

