export type CoachMode =
  | "coach"
  | "grammar"
  | "vocabulary"
  | "pronunciation"
  | "writing"
  | "interview-technical"
  | "interview-hr"
  | "discussion"
  | "picture-description"
  | "shadowing"
  | "think-in-english";

export interface VocabSuggestion {
  word: string;
  meaning: string;
}

export interface Correction {
  hasError?: boolean;
  originalQuote?: string;
  corrected?: string;
  natural?: string;
  explanation?: string;
  vocabSuggestions?: VocabSuggestion[];
  confidenceScore?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "coach";
  content: string;
  correction?: Correction;
  nextQuestion?: string;
  bookmarked?: boolean;
  createdAt: string;
}
