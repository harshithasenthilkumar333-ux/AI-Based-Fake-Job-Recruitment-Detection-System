import { ShieldCheck, Wifi, WifiOff, Loader2, LogOut, User } from 'lucide-react';
import type { DemoUser } from '../lib/auth';
import type { HealthResponse } from '../types/analysis';

interface HeaderProps {
  health: HealthResponse | null;
  healthStatus: 'checking' | 'online' | 'offline';
  onRetryHealth: () => void;
  user?: DemoUser | null;
  onLogout?: () => void;
  onBrandClick?: () => void;
}

export function Header({
  health,
  healthStatus,
  onRetryHealth,
  user,
  onLogout,
  onBrandClick,
}: HeaderProps) {
  return (
    <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <button
              type="button"
              onClick={onBrandClick}
              title="Back to landing page"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-sky-700 text-white shadow-sm transition hover:opacity-90"
              aria-label="JobShield AI home"
            >
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  JobShield AI
                </h1>
                <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                  Educational prototype
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                Screen pasted job postings for common warning signs using transparent rules and a local
                synthetic baseline classifier. Results are a screening aid—never proof of fraud.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
            {healthStatus === 'checking' && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
                role="status"
              >
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Checking API…
              </span>
            )}

            {healthStatus === 'online' && health && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800"
                role="status"
              >
                <Wifi className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>
                  API connected ·{' '}
                  {health.ml_status === 'active_synthetic_baseline'
                    ? 'Rules + synthetic baseline'
                    : 'Rule-based mode'}
                </span>
              </span>
            )}

            {healthStatus === 'offline' && (
              <button
                type="button"
                onClick={onRetryHealth}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
                title="Click to re-check connection to the FastAPI backend"
              >
                <WifiOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                API offline — Retry
              </button>
            )}

            {user && (
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                  title={user.email}
                >
                  <User className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  <span className="max-w-[130px] truncate">{user.name}</span>
                </span>
                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
                  >
                    <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                    Log out
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

