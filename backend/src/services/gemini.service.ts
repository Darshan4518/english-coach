import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

export interface GeminiHistoryTurn {
  role: "user" | "model";
  parts: { text: string }[];
}

/**
 * Streams a coach reply chunk-by-chunk. The chat object is re-created per
 * call (stateless server, history is loaded from MongoDB) rather than kept
 * alive in memory, since this is a low-traffic single-user app and MongoDB
 * is already the source of truth for conversation history.
 */
export async function* streamCoachReply(
  systemPrompt: string,
  history: GeminiHistoryTurn[],
  userText: string
): AsyncGenerator<string> {
  const chat = ai.chats.create({
    model: env.GEMINI_MODEL,
    config: { systemInstruction: systemPrompt },
    history,
  });

  const stream = await chat.sendMessageStream({ message: userText });

  for await (const chunk of stream) {
    if (chunk.text) yield chunk.text;
  }
}
