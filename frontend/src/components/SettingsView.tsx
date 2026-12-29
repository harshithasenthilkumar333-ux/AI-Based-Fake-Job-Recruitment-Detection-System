import { useState } from 'react';
import {
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { DemoUser } from '../lib/auth';
import type { DashboardPreferences } from '../lib/settings';
import type { HealthResponse } from '../types/analysis';

interface SettingsViewProps {
  user: DemoUser | null;
  preferences: DashboardPreferences;
  onChangePreferences: (next: DashboardPreferences) => void;
  health: HealthResponse | null;
  healthStatus: 'checking' | 'online' | 'offline';
  onRetryHealth: () => void;
  historyCount: number;
  onClearHistory: () => void;
  onLogout: () => void;
}

export function SettingsView({
  user,
  preferences,
  onChangePreferences,
  health,
  healthStatus,
  onRetryHealth,
  historyCount,
  onClearHistory,
  onLogout,
}: SettingsViewProps) {
  const [confirmingClear, setConfirmingClear] = useState(false);

  return (
    <div className="animate-fade-slide-in space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Settings</h2>
        <p className="mt-1 text-sm text-slate-600">
          Manage your local browser preferences, check backend connectivity, and review privacy
          controls.
        </p>
      </div>

      {/* Analysis preferences */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <h3 className="text-base font-semibold text-slate-900">Screening preferences</h3>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Saved locally in this browser (<code className="text-[11px]">localStorage</code>).
        </p>

        <div className="mt-4 divide-y divide-slate-100">
          <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
            <div>
              <span className="block text-sm font-medium text-slate-900">
                Save analyses to local history
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Stores a short excerpt (up to 140 characters) and the risk result—never the full
                pasted posting.
              </span>
            </div>
            <input
              type="checkbox"
              checked={preferences.autoSaveHistory}
              onChange={(e) =>
                onChangePreferences({
                  ...preferences,
                  autoSaveHistory: e.target.checked,
                })
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
          </label>

          <label className="flex cursor-pointer items-start justify-between gap-4 py-3">
            <div>
              <span className="block text-sm font-medium text-slate-900">
                Expand score calculation details by default
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Automatically shows the rule-based vs synthetic baseline breakdown on each result.
              </span>
            </div>
            <input
              type="checkbox"
              checked={preferences.expandMethodDetails}
              onChange={(e) =>
                onChangePreferences({
                  ...preferences,
                  expandMethodDetails: e.target.checked,
                })
              }
              className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
          </label>
        </div>
      </section>

      {/* Backend API status */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {healthStatus === 'online' ? (
              <Wifi className="h-4 w-4 text-teal-700" aria-hidden="true" />
            ) : healthStatus === 'offline' ? (
              <WifiOff className="h-4 w-4 text-amber-700" aria-hidden="true" />
            ) : (
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" aria-hidden="true" />
            )}
            <h3 className="text-base font-semibold text-slate-900">Backend API status</h3>
          </div>

          <button
            type="button"
            onClick={onRetryHealth}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Recheck
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Connection
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {healthStatus === 'online'
                ? 'Connected'
                : healthStatus === 'offline'
                  ? 'Offline'
                  : 'Checking…'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Analysis mode
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {health
                ? health.ml_status === 'active_synthetic_baseline'
                  ? 'Rules + synthetic baseline'
                  : 'Rule-based fallback'
                : '—'}
            </dd>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Synthetic samples
            </dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums text-slate-900">
              {health ? `${health.synthetic_sample_count} fictional examples` : '—'}
            </dd>
          </div>
        </dl>
      </section>

      {/* Demo profile & privacy */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-sky-700" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">Demo account</h3>
          </div>
          {user && (
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-medium text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-600">{user.email}</p>
            </div>
          )}
          <p className="mt-3 text-xs leading-relaxed text-slate-500">
            This student prototype uses browser-local demo authentication only—it is not secure
            production authentication.
          </p>
          <button
            type="button"
            onClick={onLogout}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            Log out
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <h3 className="text-base font-semibold text-slate-900">Privacy &amp; data</h3>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Submitted job postings are analyzed in memory on the local FastAPI backend and are never
            logged or stored on the server. Currently storing{' '}
            <strong>{historyCount}</strong> saved item{historyCount === 1 ? '' : 's'} in browser
            storage.
          </p>

          {!confirmingClear ? (
            <button
              type="button"
              disabled={historyCount === 0}
              onClick={() => setConfirmingClear(true)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-800 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear analysis history
            </button>
          ) : (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <p className="font-medium">Remove all {historyCount} saved history items?</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmingClear(false);
                  }}
                  className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Yes, clear all
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
