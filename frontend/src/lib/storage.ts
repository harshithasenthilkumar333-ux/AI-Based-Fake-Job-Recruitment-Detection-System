import type { AnalyzeResponse, HistoryEntry } from '../types/analysis';

const STORAGE_KEY = 'jobshield_ai_history_v1';
const MAX_HISTORY_ITEMS = 12;
const EXCERPT_MAX_CHARS = 140;

function makeExcerpt(fullText: string): string {
  const normalized = fullText.replace(/\s+/g, ' ').trim();
  if (normalized.length <= EXCERPT_MAX_CHARS) {
    return normalized;
  }
  return `${normalized.slice(0, EXCERPT_MAX_CHARS - 1).trimEnd()}…`;
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is HistoryEntry =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as HistoryEntry).id === 'string' &&
        typeof (item as HistoryEntry).analyzedAt === 'string' &&
        typeof (item as HistoryEntry).excerpt === 'string' &&
        Boolean((item as HistoryEntry).result)
    );
  } catch {
    return [];
  }
}

export function saveHistoryEntry(fullText: string, result: AnalyzeResponse): HistoryEntry[] {
  const entry: HistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    analyzedAt: new Date().toISOString(),
    excerpt: makeExcerpt(fullText),
    charCount: result.analyzed_char_count,
    result,
  };

  const current = loadHistory();
  const updated = [entry, ...current].slice(0, MAX_HISTORY_ITEMS);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
  return updated;
}

export function deleteHistoryEntry(id: string): HistoryEntry[] {
  const updated = loadHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors gracefully
  }
  return updated;
}

export function clearHistory(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully
  }
}

