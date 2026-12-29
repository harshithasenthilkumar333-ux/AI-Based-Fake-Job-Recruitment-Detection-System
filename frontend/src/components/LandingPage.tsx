import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  History,
  Info,
  LogIn,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogIn: () => void;
  isSignedIn: boolean;
  onOpenDashboard: () => void;
}

const FEATURES = [
  {
    icon: SlidersHorizontal,
    title: 'Transparent signal checks',
    description:
      'Flags upfront fees, early ID or banking requests, pressure tactics, unofficial messaging apps, and vague role details with plain-language explanations.',
  },
  {
    icon: Sparkles,
    title: 'Rules + synthetic baseline',
    description:
      'Combines understandable rule-based checks with a local scikit-learn TF-IDF baseline trained on clearly labeled fictional postings—no external AI keys required.',
  },
  {
    icon: ClipboardCheck,
    title: 'Practical next steps',
    description:
      'Translates findings into calm, actionable steps such as verifying the company careers page and confirming recruiter email domains.',
  },
  {
    icon: History,
    title: 'Browser-local history',
    description:
      'Stores only a short excerpt and the risk assessment in your browser so you can review past checks without saving full postings on a server.',
  },
];

const STEPS = [
  {
    number: '1',
    title: 'Paste a job posting',
    description: 'Include the title, description, pay, contact email, and application instructions.',
  },
  {
    number: '2',
    title: 'Review highlighted cues',
    description: 'See a 0–100 screening estimate, each detected signal, and why context matters.',
  },
  {
    number: '3',
    title: 'Verify independently',
    description: 'Follow practical next steps to confirm the employer through official channels.',
  },
];

export function LandingPage({
  onGetStarted,
  onLogIn,
  isSignedIn,
  onOpenDashboard,
}: LandingPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#f4f8fa] text-slate-900">
      {/* Top navigation */}
      <header className="border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-sky-700 text-white shadow-sm"
              aria-hidden="true"
            >
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-slate-900">JobShield AI</span>
              <span className="ml-2 hidden rounded-full border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-800 sm:inline-flex">
                Student prototype
              </span>
            </div>
          </div>

          <nav aria-label="Primary actions" className="flex items-center gap-2.5">
            {isSignedIn ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onLogIn}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <LogIn className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  Log In
                </button>
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero section */}
        <section className="border-b border-slate-200/70 bg-gradient-to-b from-white via-sky-50/40 to-[#f4f8fa]">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-900">
                <ShieldCheck className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                Automated job-posting screening aid
              </div>

              <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Pause, check the signs, and verify job postings with clarity.
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                <strong>JobShield AI</strong> helps job seekers inspect pasted listings for common
                warning signs—such as upfront payment requests, early requests for sensitive IDs, or
                unrealistic pay promises—and explains each cue in plain language.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={isSignedIn ? onOpenDashboard : onGetStarted}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  {isSignedIn ? 'Go to Dashboard' : 'Get Started'}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={onLogIn}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50"
                  >
                    <LogIn className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    Log In
                  </button>
                )}
              </div>

              <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700" aria-hidden="true" />
                <span>
                  Educational prototype using transparent rules and synthetic demo data. Screening
                  results are estimates, never proof that a posting is fake or legitimate.
                </span>
              </p>
            </div>

            {/* Calm illustrative screening preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md shadow-slate-200/50 sm:p-6">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Fictional preview
                  </span>
                  <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                    Needs review · 44 / 100
                  </span>
                </div>

                <div className="mt-4">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80">
                    <div className="h-full w-[44%] rounded-full bg-amber-500" />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[11px] text-slate-500">
                    <span>Low risk</span>
                    <span>Needs review</span>
                    <span>High risk</span>
                  </div>
                </div>

                <ul className="mt-5 space-y-2.5">
                  <li className="flex items-start gap-2.5 rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-slate-50/60 p-3 text-xs">
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-slate-900">Urgency / pressure phrasing</p>
                      <p className="mt-0.5 text-slate-600">
                        Asks candidates to reply within 24 hours before spots close.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl border border-slate-200 border-l-4 border-l-sky-500 bg-slate-50/60 p-3 text-xs">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-slate-900">Personal email domain</p>
                      <p className="mt-0.5 text-slate-600">
                        Context cue only—small teams sometimes recruit from personal domains.
                      </p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/60 p-3 text-xs text-teal-950">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
                    <span>Next step: Verify the role on the employer’s official careers page.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Key features */}
        <section aria-labelledby="features-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 id="features-heading" className="text-2xl font-bold tracking-tight text-slate-900">
              Key features
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Built to explain what stands out—and remind you that context matters—without black-box
              claims or alarming language.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:border-teal-200 hover:shadow-sm"
              >
                <span
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 border border-teal-100"
                  aria-hidden="true"
                >
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* How it works + Prototype note */}
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">How it works</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {STEPS.map((step) => (
                <div key={step.number} className="flex items-start gap-3.5">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sm font-bold text-sky-800 border border-sky-200"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-4 rounded-xl border border-sky-100 bg-sky-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs leading-relaxed text-sky-950">
                <p className="font-semibold">Simple demo login included</p>
                <p className="mt-0.5 text-sky-900">
                  Use the built-in demo account or create a local demo profile to explore the
                  dashboard. Authentication is browser-only for this student prototype—not secure
                  production auth.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={isSignedIn ? onOpenDashboard : onLogIn}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  {isSignedIn ? 'Open Dashboard' : 'Log In'}
                </button>
                {!isSignedIn && (
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                  >
                    Get Started
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <strong>JobShield AI</strong> — Student educational prototype. Always verify employers
            and job listings independently.
          </p>
          <p>Local demo authentication · No external AI APIs</p>
        </div>
      </footer>
    </div>
  );
}
