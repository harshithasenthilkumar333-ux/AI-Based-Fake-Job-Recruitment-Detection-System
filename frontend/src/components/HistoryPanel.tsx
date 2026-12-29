import { useState } from 'react';
import { Clock, Lock, Trash2, X } from 'lucide-react';
import type { HistoryEntry, RiskLevel } from '../types/analysis';

interface HistoryPanelProps {
  entries: HistoryEntry[];
  selectedId: string | null;
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

const BADGE_CLASSES: Record<RiskLevel, string> = {
  'Low risk': 'border-teal-200 bg-teal-50 text-teal-800',
  'Needs review': 'border-amber-200 bg-amber-50 text-amber-900',
  'High risk': 'border-rose-200 bg-rose-50 text-rose-800',
};

function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function HistoryPanel({
  entries,
  selectedId,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryPanelProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  const handleClearConfirm = () => {
    onClearAll();
    setConfirmingClear(false);
  };

  return (
    <aside
      aria-labelledby="history-heading"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-sky-700" aria-hidden="true" />
          <h2 id="history-heading" className="text-base font-semibold text-slate-900">
            Recent history
          </h2>
        </div>

        {entries.length > 0 && !confirmingClear && (
          <button
            type="button"
            onClick={() => setConfirmingClear(true)}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {confirmingClear && (
        <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
          <p className="font-medium">Clear all saved browser history?</p>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearConfirm}
              className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
            >
              Yes, clear all
            </button>
            <button
              type="button"
              onClick={() => setConfirmingClear(false)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Privacy disclosure */}
      <p className="mt-2.5 flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-600">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
        <span>
          Stored locally in your browser (<code className="text-[10px]">localStorage</code>). Only a short
          excerpt and the risk assessment are saved—not the full job posting.
        </span>
      </p>

      {entries.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center">
          <p className="text-sm font-medium text-slate-700">No saved checks yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Analyze a job posting or sample to keep a quick local log here.
          </p>
        </div>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {entries.map((entry) => {
            const isSelected = selectedId === entry.id;
            return (
              <li
                key={entry.id}
                className={`group relative rounded-xl border transition ${
                  isSelected
                    ? 'border-teal-500 bg-teal-50/40 ring-1 ring-teal-500/20'
                    : 'border-slate-200 bg-white hover:border-teal-300 hover:bg-slate-50/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(entry)}
                  className="w-full rounded-xl p-3 pr-9 text-left"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${BADGE_CLASSES[entry.result.risk_level]}`}
                    >
                      {entry.result.risk_level} · {entry.result.risk_score}
                    </span>
                    <span className="text-[11px] text-slate-500">{formatDate(entry.analyzedAt)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-700">
                    {entry.excerpt}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(entry.id);
                  }}
                  aria-label={`Remove saved analysis from ${formatDate(entry.analyzedAt)}`}
                  title="Remove item"
                  className="absolute top-2.5 right-2 rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}

