export interface DashboardPreferences {
  autoSaveHistory: boolean;
  expandMethodDetails: boolean;
}

const PREFS_KEY = 'jobshield_ai_preferences_v1';

export const DEFAULT_PREFERENCES: DashboardPreferences = {
  autoSaveHistory: true,
  expandMethodDetails: false,
};

export function loadPreferences(): DashboardPreferences {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<DashboardPreferences>;
    return {
      autoSaveHistory:
        typeof parsed.autoSaveHistory === 'boolean'
          ? parsed.autoSaveHistory
          : DEFAULT_PREFERENCES.autoSaveHistory,
      expandMethodDetails:
        typeof parsed.expandMethodDetails === 'boolean'
          ? parsed.expandMethodDetails
          : DEFAULT_PREFERENCES.expandMethodDetails,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: DashboardPreferences): void {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
