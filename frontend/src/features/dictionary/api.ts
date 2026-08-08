import { apiClient } from "@/lib/api-client";

export interface VocabWord {
  _id: string;
  word: string;
  meaning: string;
  exampleSentence?: string;
  category: string;
  createdAt: string;
}

export async function fetchWords(): Promise<VocabWord[]> {
  const { data } = await apiClient.get("/dictionary");
  return data.words;
}
