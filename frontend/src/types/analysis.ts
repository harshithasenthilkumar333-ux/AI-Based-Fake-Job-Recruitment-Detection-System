export type RiskLevel = 'Low risk' | 'Needs review' | 'High risk';
export type SeverityLevel = 'low' | 'medium' | 'high';
export type ModelStatus = 'active_synthetic_baseline' | 'rule_based_fallback';

export interface DetectedSignal {
  id: string;
  title: string;
  category: string;
  severity: SeverityLevel;
  score_impact: number;
  explanation: string;
  context_note: string;
  evidence: string[];
}

export interface ModelInsight {
  status: ModelStatus;
  label: string;
  description: string;
  rule_score: number;
  ml_pattern_score: number | null;
  synthetic_sample_count: number;
  note: string;
}

export interface AnalyzeResponse {
  risk_level: RiskLevel;
  risk_score: number;
  score_explanation: string;
  context_reminder: string;
  disclaimer: string;
  signals: DetectedSignal[];
  next_steps: string[];
  model_insight: ModelInsight;
  analyzed_char_count: number;
}

export interface HealthResponse {
  status: 'ok';
  service: string;
  ml_status: ModelStatus;
  synthetic_sample_count: number;
  version: string;
}

/**
 * Saved locally in browser localStorage.
 * Stores only a short excerpt and the analysis result—never the full pasted posting text.
 */
export interface HistoryEntry {
  id: string;
  analyzedAt: string;
  excerpt: string;
  charCount: number;
  result: AnalyzeResponse;
}

export interface SamplePosting {
  id: string;
  label: string;
  tag: 'Ordinary' | 'Context example' | 'Needs review' | 'Suspicious';
  shortDescription: string;
  text: string;
}

