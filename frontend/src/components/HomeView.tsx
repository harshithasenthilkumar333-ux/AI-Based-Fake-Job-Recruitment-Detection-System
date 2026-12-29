import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Info,
  Search,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { DemoUser } from '../lib/auth';
import type { HistoryEntry, RiskLevel } from '../types/analysis';

interface HomeViewProps {
  user: DemoUser | null;
  history: HistoryEntry[];
  onGoAnalyze: () => void;
  onGoHistory: () => void;
  onOpenHistoryEntry: (entry: HistoryEntry) => void;
}

const BADGE_CLASSES: Record<RiskLevel, string> = {
  'Low risk': 'border-teal-200 bg-teal-50 text-teal-800',
  'Needs review': 'border-amber-200 bg-amber-50 text-amber-900',
  'High risk': 'border-rose-200 bg-rose-50 text-rose-800',
};

function formatDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function HomeView({
  user,
  history,
  onGoAnalyze,
  onGoHistory,
  onOpenHistoryEntry,
}: HomeViewProps) {
  const lowCount = history.filter((item) => item.result.risk_level === 'Low risk').length;
  const reviewCount = history.filter((item) => item.result.risk_level === 'Needs review').length;
  const highCount = history.filter((item) => item.result.risk_level === 'High risk').length;
  const recent = history.slice(0, 4);

  return (
    <div className="animate-fade-slide-in space-y-6">
      {/* Welcome card */}
      <section className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-50/70 via-white to-sky-50/60 p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
              Dashboard overview
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
              Welcome back{user?.name ? `, ${user.name}` : ''}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
              Paste a job description to screen for common warning signs, review plain-language
              explanations, and follow practical steps to verify the employer independently.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoAnalyze}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            Analyze a job
          </button>
        </div>
      </section>

      {/* Local history summary metrics */}
      <section aria-label="Local screening summary" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Saved checks</span>
            <Clock className="h-4 w-4 text-sky-700" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900">{history.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Low risk</span>
            <ShieldCheck className="h-4 w-4 text-teal-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-teal-800">{lowCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Needs review</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-amber-800">{reviewCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>High risk</span>
            <ShieldAlert className="h-4 w-4 text-rose-600" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-rose-800">{highCount}</p>
        </div>
      </section>

      {/* Recent checks */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900">Recent local screenings</h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onGoHistory}
              className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center">
            <p className="text-sm font-medium text-slate-700">No saved checks yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Start by analyzing a pasted job posting or trying one of the fictional demo samples.
            </p>
            <button
              type="button"
              onClick={onGoAnalyze}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-4 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100"
            >
              Go to Analyze Job
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {recent.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => onOpenHistoryEntry(entry)}
                  className="flex w-full flex-col gap-2 py-3 text-left transition hover:bg-slate-50/80 sm:flex-row sm:items-center sm:justify-between sm:rounded-lg sm:px-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-slate-800">{entry.excerpt}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{formatDate(entry.analyzedAt)}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 self-start rounded-full border px-2.5 py-0.5 text-xs font-medium sm:self-center ${BADGE_CLASSES[entry.result.risk_level]}`}
                  >
                    {entry.result.risk_level} · {entry.result.risk_score}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Screening disclaimer reminder */}
      <div className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs leading-relaxed text-sky-950">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
        <p>
          <strong>Reminder:</strong> Results are automated screening estimates, not definitive
          judgments. Remote work, spelling mistakes, or a personal email alone never prove fraud—
          always verify employers independently.
        </p>
      </div>
    </div>
  );
}
