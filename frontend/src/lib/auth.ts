/**
 * DEMO AUTHENTICATION ONLY — NOT SECURE PRODUCTION AUTHENTICATION.
 *
 * For this student prototype, demo accounts and the active session are stored
 * purely in browser localStorage with no server-side identity, hashing, or tokens.
 * Never use real passwords here and never deploy this pattern in production.
 */

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

interface StoredDemoAccount extends DemoUser {
  // Stored in plaintext strictly for local student-prototype demo purposes.
  password: string;
}

const USERS_KEY = 'jobshield_ai_demo_users_v1';
const SESSION_KEY = 'jobshield_ai_demo_session_v1';

export const DEMO_LOGIN_CREDENTIALS = {
  email: 'demo@jobshield.example',
  password: 'DemoUser123!',
  name: 'Demo Student',
} as const;

const SEEDED_DEMO_ACCOUNT: StoredDemoAccount = {
  id: 'demo-seeded-user',
  name: DEMO_LOGIN_CREDENTIALS.name,
  email: DEMO_LOGIN_CREDENTIALS.email,
  password: DEMO_LOGIN_CREDENTIALS.password,
  createdAt: '2026-01-01T00:00:00.000Z',
};

function readAccounts(): StoredDemoAccount[] {
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [SEEDED_DEMO_ACCOUNT];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [SEEDED_DEMO_ACCOUNT];

    const valid = parsed.filter(
      (item): item is StoredDemoAccount =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as StoredDemoAccount).email === 'string' &&
        typeof (item as StoredDemoAccount).password === 'string'
    );

    const hasSeeded = valid.some(
      (acc) => acc.email.toLowerCase() === SEEDED_DEMO_ACCOUNT.email.toLowerCase()
    );
    return hasSeeded ? valid : [SEEDED_DEMO_ACCOUNT, ...valid];
  } catch {
    return [SEEDED_DEMO_ACCOUNT];
  }
}

function writeAccounts(accounts: StoredDemoAccount[]): void {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

function toPublicUser(account: StoredDemoAccount): DemoUser {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    createdAt: account.createdAt,
  };
}

export function getDemoSession(): DemoUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      typeof (parsed as DemoUser).email === 'string' &&
      typeof (parsed as DemoUser).id === 'string'
    ) {
      return parsed as DemoUser;
    }
    return null;
  } catch {
    return null;
  }
}

function saveDemoSession(user: DemoUser): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors gracefully
  }
}

export function clearDemoSession(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

export interface AuthResult {
  ok: boolean;
  user?: DemoUser;
  error?: string;
}

export function loginDemoAccount(emailInput: string, password: string): AuthResult {
  const email = emailInput.trim().toLowerCase();
  const accounts = readAccounts();
  const matched = accounts.find((acc) => acc.email.toLowerCase() === email);

  if (!matched || matched.password !== password) {
    return {
      ok: false,
      error: 'Email or password did not match a local demo account. Try the demo credentials shown below or create a new demo account.',
    };
  }

  const user = toPublicUser(matched);
  saveDemoSession(user);
  return { ok: true, user };
}

export function registerDemoAccount(
  nameInput: string,
  emailInput: string,
  password: string
): AuthResult {
  const email = emailInput.trim().toLowerCase();
  const accounts = readAccounts();

  if (accounts.some((acc) => acc.email.toLowerCase() === email)) {
    return {
      ok: false,
      error: 'A demo account with this email already exists in this browser. Try logging in instead.',
    };
  }

  const fallbackName = email.split('@')[0] || 'Student User';
  const newAccount: StoredDemoAccount = {
    id: `demo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: nameInput.trim() || fallbackName,
    email,
    password,
    createdAt: new Date().toISOString(),
  };

  writeAccounts([...accounts, newAccount]);
  const user = toPublicUser(newAccount);
  saveDemoSession(user);
  return { ok: true, user };
}
