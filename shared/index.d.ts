export type Priority = 'high' | 'medium' | 'low';
export type Tone = 'red' | 'amber' | 'blue' | 'green';

export interface Dimension {
  id: string;
  label: string;
  priority: Priority;
  whyItMatters: string;
  question: string;
  defaultValue: string;
  defaultRationale: string;
}

export interface ConfirmedItem {
  dimension: string;
  label: string;
  value: string;
  quote: string;
  inferred: boolean;
  inferenceNote?: string;
}

export interface MissingItem {
  dimension: string;
  label: string;
  priority: Priority;
  whyItMatters: string;
  question: string;
  tentativeQuote?: string;
  reason?: string;
}

export interface Assumption {
  id: string;
  dimension: string;
  label: string;
  value: string;
  rationale: string;
  locked?: boolean;
}

export interface Question {
  order: number;
  dimension: string;
  label: string;
  priority: Priority;
  question: string;
  context: string;
}

export interface VaguePhrase {
  phrase: string;
  suggestion: string;
  index: number;
}

export interface AnalysisResult {
  input: string;
  stats: {
    words: number;
    sentences: number;
    vagueCount: number;
    confirmedCount: number;
    missingCount: number;
  };
  confirmed: ConfirmedItem[];
  missing: MissingItem[];
  questions: Question[];
  assumptions: Assumption[];
  lockedAssumptions: Assumption[];
  vaguePhrases: VaguePhrase[];
  completeness: {
    covered: number;
    total: number;
    confirmedCount: number;
    lockedCount: number;
    percentage: number;
    formula: string;
  };
  readiness: { label: string; tone: Tone };
}

export declare const DIMENSIONS: Dimension[];
export declare const SAMPLES: Array<{ id: string; title: string; text: string }>;

export declare function analyze(rawInput: string, lockedAssumptionIds?: string[]): AnalysisResult;
export declare function exportMarkdown(result: AnalysisResult): string;
export declare function scoreCompleteness(confirmedCount: number, lockedCount: number): AnalysisResult['completeness'];
export declare function readinessLabel(percentage: number): AnalysisResult['readiness'];
export declare function segmentSentences(input: string): string[];
export declare function wordCount(input: string): number;
export declare function detectVaguePhrases(input: string): VaguePhrase[];
