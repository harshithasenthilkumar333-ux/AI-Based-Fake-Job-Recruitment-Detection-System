import { useCallback, useEffect, useState } from 'react';
import { Loader2, Menu, ShieldCheck, Wifi, WifiOff } from 'lucide-react';
import { AnalyzerForm } from './components/AnalyzerForm';
import { AuthPage } from './components/AuthPage';
import { ContextBanner } from './components/ContextBanner';
import { DashboardSidebar, type DashboardTab } from './components/DashboardSidebar';
import { HistoryPanel } from './components/HistoryPanel';
import { HomeView } from './components/HomeView';
import { LandingPage } from './components/LandingPage';
import { ResultsPanel } from './components/ResultsPanel';
import { SettingsView } from './components/SettingsView';
import { analyzePosting, fetchHealth } from './lib/api';
import { clearDemoSession, getDemoSession, type DemoUser } from './lib/auth';
import {
  loadPreferences,
  savePreferences,
  type DashboardPreferences,
} from './lib/settings';
import { clearHistory, deleteHistoryEntry, loadHistory, saveHistoryEntry } from './lib/storage';
import type {
  AnalyzeResponse,
  HealthResponse,
  HistoryEntry,
  RiskLevel,
  SamplePosting,
} from './types/analysis';

const MIN_POSTING_LENGTH = 30;
const MAX_POSTING_LENGTH = 20000;

type AppRoute = 'landing' | 'login' | 'signup' | 'dashboard';

interface ParsedLocation {
  route: AppRoute;
  tab: DashboardTab;
}

function parseLocationFromHash(): ParsedLocation {
  const hash = window.location.hash.replace(/^#/, '');
  if (hash === '/login') return { route: 'login', tab: 'analyze' };
  if (hash === '/signup') return { route: 'signup', tab: 'analyze' };
  if (hash === '/dashboard/home') return { route: 'dashboard', tab: 'home' };
  if (hash === '/dashboard/history') return { route: 'dashboard', tab: 'history' };
  if (hash === '/dashboard/settings') return { route: 'dashboard', tab: 'settings' };
  if (hash === '/dashboard' || hash === '/dashboard/analyze') {
    return { route: 'dashboard', tab: 'analyze' };
  }
  return { route: 'landing', tab: 'analyze' };
}

function toHash(route: AppRoute, tab: DashboardTab): string {
  if (route === 'login') return '#/login';
  if (route === 'signup') return '#/signup';
  if (route === 'dashboard') return `#/dashboard/${tab}`;
  return '#/';
}

const TAB_TITLES: Record<DashboardTab, { title: string; subtitle: string }> = {
  home: {
    title: 'Home',
    subtitle: 'Overview of your recent local job-posting screenings',
  },
  analyze: {
    title: 'Analyze Job',
    subtitle: 'Screen pasted job descriptions for common warning signs',
  },
  history: {
    title: 'History',
    subtitle: 'Review or clear saved browser-local screening results',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Local preferences, API status, and privacy controls',
  },
};

export default function App() {
  const [user, setUser] = useState<DemoUser | null>(() => getDemoSession());
  const [route, setRoute] = useState<AppRoute>(() => {
    const parsed = parseLocationFromHash();
    const session = getDemoSession();
    if (parsed.route === 'dashboard' && !session) return 'login';
    if ((parsed.route === 'login' || parsed.route === 'signup') && session) return 'dashboard';
    return parsed.route;
  });
  const [activeTab, setActiveTab] = useState<DashboardTab>(() => parseLocationFromHash().tab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [authNotice, setAuthNotice] = useState<string | null>(() => {
    return parseLocationFromHash().route === 'dashboard' && !getDemoSession()
      ? 'Please log in with a demo account to open the job-checking dashboard.'
      : null;
  });

  const [preferences, setPreferences] = useState<DashboardPreferences>(() => loadPreferences());
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthStatus, setHealthStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  const [text, setText] = useState('');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const [currentResult, setCurrentResult] = useState<AnalyzeResponse | null>(null);
  const [viewingHistoryEntry, setViewingHistoryEntry] = useState<HistoryEntry | null>(null);
  const [historyFilter, setHistoryFilter] = useState<'All' | RiskLevel>('All');
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  const navigate = useCallback(
    (nextRoute: AppRoute, nextTab?: DashboardTab, notice: string | null = null) => {
      const targetTab = nextTab ?? activeTab;
      setAuthNotice(notice);
      setRoute(nextRoute);
      if (nextTab) setActiveTab(nextTab);
      const nextHash = toHash(nextRoute, targetTab);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab]
  );

  useEffect(() => {
    const handleHashChange = () => {
      const parsed = parseLocationFromHash();
      if (parsed.route === 'dashboard' && !user) {
        navigate(
          'login',
          'analyze',
          'Please log in with a demo account to open the job-checking dashboard.'
        );
        return;
      }
      if ((parsed.route === 'login' || parsed.route === 'signup') && user) {
        navigate('dashboard', parsed.tab);
        return;
      }
      setAuthNotice(null);
      setRoute(parsed.route);
      if (parsed.route === 'dashboard') {
        setActiveTab(parsed.tab);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [navigate, user]);

  const checkBackendHealth = useCallback(async () => {
    setHealthStatus('checking');
    try {
      const data = await fetchHealth();
      setHealth(data);
      setHealthStatus('online');
    } catch {
      setHealth(null);
      setHealthStatus('offline');
    }
  }, []);

  useEffect(() => {
    if (route === 'dashboard') {
      void checkBackendHealth();
    }
  }, [route, checkBackendHealth]);

  const handleChangePreferences = (next: DashboardPreferences) => {
    setPreferences(next);
    savePreferences(next);
  };

  const handleAuthSuccess = (authenticatedUser: DemoUser) => {
    setUser(authenticatedUser);
    navigate('dashboard', 'analyze');
  };

  const handleLogout = () => {
    clearDemoSession();
    setUser(null);
    setMobileMenuOpen(false);
    setCurrentResult(null);
    setViewingHistoryEntry(null);
    setValidationError(null);
    setServerError(null);
    navigate('landing');
  };

  const handleSelectTab = (tab: DashboardTab) => {
    navigate('dashboard', tab);
  };

  const handleTextChange = (value: string) => {
    setText(value);
    setActiveSampleId(null);
    if (validationError) setValidationError(null);
    if (serverError) setServerError(null);
  };

  const handleLoadSample = (sample: SamplePosting) => {
    setText(sample.text);
    setActiveSampleId(sample.id);
    setValidationError(null);
    setServerError(null);
  };

  const handleClear = () => {
    setText('');
    setActiveSampleId(null);
    setValidationError(null);
    setServerError(null);
    setCurrentResult(null);
    setViewingHistoryEntry(null);
  };

  const handleAnalyze = async () => {
    setValidationError(null);
    setServerError(null);

    const trimmed = text.trim();
    if (!trimmed) {
      setValidationError('Please paste a job posting before clicking Analyze posting.');
      return;
    }
    if (trimmed.length < MIN_POSTING_LENGTH) {
      setValidationError(
        `This text is too short to screen reliably. Please enter at least ${MIN_POSTING_LENGTH} characters (for example, role title, duties, and how to apply).`
      );
      return;
    }
    if (text.length > MAX_POSTING_LENGTH) {
      setValidationError(
        `This text exceeds the ${MAX_POSTING_LENGTH.toLocaleString()}-character limit. Please shorten the posting and try again.`
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await analyzePosting(trimmed);
      setCurrentResult(response);
      setViewingHistoryEntry(null);
      if (preferences.autoSaveHistory) {
        const updatedHistory = saveHistoryEntry(trimmed, response);
        setHistory(updatedHistory);
      }
      if (healthStatus === 'offline') {
        void checkBackendHealth();
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Something went wrong while analyzing this posting. Please try again.';
      setServerError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setCurrentResult(entry.result);
    setViewingHistoryEntry(entry);
    setValidationError(null);
    setServerError(null);
  };

  const handleOpenHistoryFromHome = (entry: HistoryEntry) => {
    handleSelectHistory(entry);
    setHistoryFilter('All');
    navigate('dashboard', 'history');
  };

  const handleDeleteHistory = (id: string) => {
    const updated = deleteHistoryEntry(id);
    setHistory(updated);
    if (viewingHistoryEntry?.id === id) {
      setViewingHistoryEntry(null);
      setCurrentResult(null);
    }
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
    if (viewingHistoryEntry) {
      setViewingHistoryEntry(null);
      setCurrentResult(null);
    }
  };

  if (route === 'landing') {
    return (
      <LandingPage
        isSignedIn={Boolean(user)}
        onGetStarted={() => navigate('signup')}
        onLogIn={() => navigate('login')}
        onOpenDashboard={() => navigate('dashboard', 'analyze')}
      />
    );
  }

  if (route === 'login' || route === 'signup') {
    return (
      <AuthPage
        mode={route}
        notice={authNotice}
        onSuccess={handleAuthSuccess}
        onSwitchMode={(nextMode) => navigate(nextMode)}
        onBackHome={() => navigate('landing')}
      />
    );
  }

  const filteredHistory =
    historyFilter === 'All'
      ? history
      : history.filter((item) => item.result.risk_level === historyFilter);

  const tabMeta = TAB_TITLES[activeTab];

  return (
    <div className="min-h-screen bg-[#f4f8fa]">
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        historyCount={history.length}
        user={user}
        onLogout={handleLogout}
        onBrandClick={() => navigate('landing')}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main dashboard shell shifted right on desktop for the vertical sidebar */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top bar (mobile menu trigger + current page title + API status) */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileMenuOpen}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="flex items-center gap-2 lg:hidden" aria-hidden="true">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-sky-700 text-white">
                  <ShieldCheck className="h-4 w-4" />
                </span>
              </div>

              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {tabMeta.title}
                </h1>
                <p className="hidden truncate text-xs text-slate-500 sm:block">{tabMeta.subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {healthStatus === 'checking' && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600"
                  role="status"
                >
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span className="hidden sm:inline">Checking API…</span>
                </span>
              )}

              {healthStatus === 'online' && health && (
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-medium text-teal-800"
                  role="status"
                >
                  <Wifi className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    API connected ·{' '}
                    {health.ml_status === 'active_synthetic_baseline'
                      ? 'Rules + baseline'
                      : 'Rule-based'}
                  </span>
                  <span className="sm:hidden">Online</span>
                </span>
              )}

              {healthStatus === 'offline' && (
                <button
                  type="button"
                  onClick={() => void checkBackendHealth()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100"
                  title="Click to re-check connection to the FastAPI backend"
                >
                  <WifiOff className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                  <span>API offline</span>
                </button>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeTab === 'home' && (
            <HomeView
              user={user}
              history={history}
              onGoAnalyze={() => handleSelectTab('analyze')}
              onGoHistory={() => handleSelectTab('history')}
              onOpenHistoryEntry={handleOpenHistoryFromHome}
            />
          )}

          {activeTab === 'analyze' && (
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
              <div className="space-y-6 xl:col-span-8">
                <AnalyzerForm
                  text={text}
                  onChangeText={handleTextChange}
                  onAnalyze={() => void handleAnalyze()}
                  onClear={handleClear}
                  onLoadSample={handleLoadSample}
                  isLoading={isLoading}
                  validationError={validationError}
                  serverError={serverError}
                  activeSampleId={activeSampleId}
                />

                {currentResult && (
                  <ResultsPanel
                    result={currentResult}
                    sourceLabel={viewingHistoryEntry ? 'Viewing saved result' : null}
                    excerptPreview={viewingHistoryEntry ? viewingHistoryEntry.excerpt : null}
                    defaultExpandDetails={preferences.expandMethodDetails}
                  />
                )}
              </div>

              <div className="space-y-6 xl:col-span-4 xl:sticky xl:top-24">
                <ContextBanner />
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="animate-fade-slide-in space-y-5">
              {/* Filter pills */}
              <div className="flex flex-wrap items-center gap-2">
                {(['All', 'Low risk', 'Needs review', 'High risk'] as const).map((level) => {
                  const isActive = historyFilter === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setHistoryFilter(level)}
                      aria-pressed={isActive}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        isActive
                          ? 'border-teal-600 bg-teal-700 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/40'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
                <div className="xl:col-span-5">
                  <HistoryPanel
                    entries={filteredHistory}
                    selectedId={viewingHistoryEntry?.id ?? null}
                    onSelect={handleSelectHistory}
                    onDelete={handleDeleteHistory}
                    onClearAll={handleClearHistory}
                  />
                </div>

                <div className="xl:col-span-7">
                  {viewingHistoryEntry ? (
                    <ResultsPanel
                      result={viewingHistoryEntry.result}
                      sourceLabel="Viewing saved result"
                      excerptPreview={viewingHistoryEntry.excerpt}
                      defaultExpandDetails={preferences.expandMethodDetails}
                    />
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
                      <p className="text-sm font-medium text-slate-700">
                        Select a saved item to inspect the full report
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Only short excerpts and screening outcomes are stored locally in your
                        browser.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <SettingsView
              user={user}
              preferences={preferences}
              onChangePreferences={handleChangePreferences}
              health={health}
              healthStatus={healthStatus}
              onRetryHealth={() => void checkBackendHealth()}
              historyCount={history.length}
              onClearHistory={handleClearHistory}
              onLogout={handleLogout}
            />
          )}
        </main>

        <footer className="mt-8 border-t border-slate-200/80 bg-white">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>
              <strong>JobShield AI</strong> — Educational prototype using transparent rules and
              synthetic demo data. Evaluate on a verified dataset before real-world use.
            </p>
            <p>No database · No external AI APIs · Local browser storage</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
