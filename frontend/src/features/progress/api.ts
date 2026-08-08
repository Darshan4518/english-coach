import { apiClient } from "@/lib/api-client";

export interface ProgressSummary {
  currentStreak: number;
  longestStreak: number;
  totalWordsLearned: number;
  totalMistakesTracked: number;
  mistakesResolved: number;
  totalMinutesPracticed: number;
}

export interface DailyEntry {
  date: string;
  minutesPracticed: number;
  messagesExchanged: number;
  mistakesCorrected: number;
  newWordsLearned: number;
  averageConfidenceScore: number;
  technicalInterviewTurns: number;
  hrInterviewTurns: number;
  pronunciationTurns: number;
}

export interface DailyChallenge {
  mode: string;
  topic: string;
}

export async function fetchProgressSummary(): Promise<ProgressSummary> {
  const { data } = await apiClient.get("/progress/summary");
  return data;
}

export async function fetchDailyProgress(days = 7): Promise<DailyEntry[]> {
  const { data } = await apiClient.get(`/progress/daily?days=${days}`);
  return data.entries;
}

export async function fetchTodaysChallenge(): Promise<DailyChallenge> {
  const { data } = await apiClient.get("/progress/challenge");
  return data;
}

export async function reportSessionMinute(): Promise<void> {
  await apiClient.post("/progress/session-time", { minutes: 1 });
}
