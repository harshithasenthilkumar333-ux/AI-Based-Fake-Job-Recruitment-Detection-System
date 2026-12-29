import { useEffect } from 'react';
import {
  History,
  Home,
  LogOut,
  Search,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { DemoUser } from '../lib/auth';

export type DashboardTab = 'home' | 'analyze' | 'history' | 'settings';

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  historyCount: number;
  user: DemoUser | null;
  onLogout: () => void;
  onBrandClick: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  description: string;
  Icon: typeof Home;
}> = [
  { id: 'home', label: 'Home', description: 'Overview & quick actions', Icon: Home },
  { id: 'analyze', label: 'Analyze Job', description: 'Screen a job posting', Icon: Search },
  { id: 'history', label: 'History', description: 'Saved local results', Icon: History },
  { id: 'settings', label: 'Settings', description: 'Preferences & status', Icon: Settings },
];

export function DashboardSidebar({
  activeTab,
  onSelectTab,
  historyCount,
  user,
  onLogout,
  onBrandClick,
  mobileOpen,
  onCloseMobile,
}: DashboardSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const handleSelect = (tab: DashboardTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand header */}
      <div className="flex items-center justify-between border-b border-slate-200/80 px-4 py-4">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onBrandClick();
          }}
          title="Back to landing page"
          className="flex items-center gap-2.5 rounded-lg text-left transition hover:opacity-85"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-sky-700 text-white shadow-xs"
            aria-hidden="true"
          >
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-slate-900">
              JobShield AI
            </span>
            <span className="block text-[11px] font-medium text-sky-700">
              Educational prototype
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 lg:hidden"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Primary vertical navigation */}
      <nav aria-label="Dashboard navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <ul className="mt-2.5 space-y-1">
          {NAV_ITEMS.map(({ id, label, description, Icon }) => {
            const isActive = activeTab === id;
            return (
              <li key={id}>
                <a
                  href={`#/dashboard/${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive
                      ? 'bg-teal-50 font-semibold text-teal-900 ring-1 ring-inset ring-teal-200/80'
                      : 'font-medium text-slate-700 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-teal-600"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      isActive
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-white group-hover:text-teal-700'
                    }`}
                    aria-hidden="true"
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{label}</span>
                    <span
                      className={`block truncate text-[11px] font-normal ${
                        isActive ? 'text-teal-700/90' : 'text-slate-500'
                      }`}
                    >
                      {description}
                    </span>
                  </span>
                  {id === 'history' && historyCount > 0 && (
                    <span
                      className={`inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                        isActive
                          ? 'bg-teal-700 text-white'
                          : 'bg-slate-200/80 text-slate-700'
                      }`}
                    >
                      {historyCount}
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Signed-in user & logout */}
      <div className="border-t border-slate-200/80 p-3">
        {user && (
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-sky-800"
                aria-hidden="true"
              >
                <User className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900">{user.name}</p>
                <p className="truncate text-[11px] text-slate-500">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onLogout();
              }}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
            >
              <LogOut className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent vertical sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200/80 lg:bg-white">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over navigation drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
