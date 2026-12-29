import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Info,
  LogIn,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  DEMO_LOGIN_CREDENTIALS,
  loginDemoAccount,
  registerDemoAccount,
  type DemoUser,
} from '../lib/auth';

interface AuthPageProps {
  mode: 'login' | 'signup';
  notice?: string | null;
  onSuccess: (user: DemoUser) => void;
  onSwitchMode: (mode: 'login' | 'signup') => void;
  onBackHome: () => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

export function AuthPage({ mode, notice, onSuccess, onSwitchMode, onBackHome }: AuthPageProps) {
  const isLogin = mode === 'login';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const clearErrors = () => {
    setFieldErrors({});
    setFormError(null);
  };

  const handleModeSwitch = (nextMode: 'login' | 'signup') => {
    clearErrors();
    setShowPassword(false);
    setShowConfirmPassword(false);
    onSwitchMode(nextMode);
  };

  const handleFillDemo = () => {
    clearErrors();
    setEmail(DEMO_LOGIN_CREDENTIALS.email);
    setPassword(DEMO_LOGIN_CREDENTIALS.password);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address (for example, name@example.com).';
    }

    if (!password) {
      errors.password = 'Please enter your password.';
    } else if (!isLogin && password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Please choose a demo password of at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (!isLogin) {
      if (!confirmPassword) {
        errors.confirmPassword = 'Please confirm your password.';
      } else if (confirmPassword !== password) {
        errors.confirmPassword = 'Passwords do not match.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!validate()) {
      return;
    }

    const result = isLogin
      ? loginDemoAccount(email, password)
      : registerDemoAccount(name, email, password);

    if (!result.ok || !result.user) {
      setFormError(result.error ?? 'Could not complete sign in. Please try again.');
      return;
    }

    onSuccess(result.user);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f8fa]">
      {/* Simple top bar */}
      <header className="border-b border-slate-200/80 bg-white/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2.5 rounded-lg text-left transition hover:opacity-85"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-sky-700 text-white shadow-xs"
              aria-hidden="true"
            >
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">JobShield AI</span>
          </button>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6">
        <div className="animate-fade-slide-in rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {isLogin ? 'Log in to JobShield AI' : 'Create a demo account'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {isLogin
                ? 'Access the job-posting screening dashboard.'
                : 'Get started with a local demo profile for this prototype.'}
            </p>
          </div>

          {/* Demo prototype notice */}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-sky-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
            <p>
              <strong>Student prototype demo auth:</strong> Accounts are stored only in your
              browser (<code className="text-[11px]">localStorage</code>). This is not secure
              production authentication—please use a made-up demo password.
            </p>
          </div>

          {notice && (
            <div
              role="status"
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900"
            >
              {notice}
            </div>
          )}

          {isLogin && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-800">Demo login details</span>
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-800 transition hover:bg-teal-50"
                >
                  Fill demo account
                </button>
              </div>
              <dl className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                <div>
                  <dt className="text-[10px] uppercase tracking-wide text-slate-500">Email</dt>
                  <dd className="font-mono text-[11px] text-slate-800">
                    {DEMO_LOGIN_CREDENTIALS.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] uppercase tracking-wide text-slate-500">Password</dt>
                  <dd className="font-mono text-[11px] text-slate-800">
                    {DEMO_LOGIN_CREDENTIALS.password}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="auth-name" className="block text-sm font-medium text-slate-800">
                  Name <span className="text-xs font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  id="auth-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-sm font-medium text-slate-800">
                Email address
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }
                  if (formError) setFormError(null);
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'auth-email-error' : undefined}
                className={`mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 ${
                  fieldErrors.email ? 'border-rose-400' : 'border-slate-300'
                }`}
              />
              {fieldErrors.email && (
                <p id="auth-email-error" role="alert" className="mt-1 text-xs text-rose-700">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="auth-password" className="block text-sm font-medium text-slate-800">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                    if (formError) setFormError(null);
                  }}
                  placeholder={isLogin ? 'Enter password' : `At least ${MIN_PASSWORD_LENGTH} characters`}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'auth-password-error' : undefined}
                  className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 ${
                    fieldErrors.password ? 'border-rose-400' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition hover:text-slate-800"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="auth-password-error" role="alert" className="mt-1 text-xs text-rose-700">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {!isLogin && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-sm font-medium text-slate-800"
                >
                  Confirm password
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (fieldErrors.confirmPassword) {
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                      }
                    }}
                    placeholder="Re-enter demo password"
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={
                      fieldErrors.confirmPassword ? 'auth-confirm-password-error' : undefined
                    }
                    className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-teal-600 focus:ring-2 focus:ring-teal-600/20 ${
                      fieldErrors.confirmPassword ? 'border-rose-400' : 'border-slate-300'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    aria-pressed={showConfirmPassword}
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 transition hover:text-slate-800"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    id="auth-confirm-password-error"
                    role="alert"
                    className="mt-1 text-xs text-rose-700"
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              {isLogin ? (
                <>
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  Log In
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Create Demo Account
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            {isLogin ? "Don't have a demo account yet? " : 'Already have a demo account? '}
            <button
              type="button"
              onClick={() => handleModeSwitch(isLogin ? 'signup' : 'login')}
              className="font-semibold text-teal-700 hover:text-teal-800 hover:underline"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
