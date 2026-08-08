import { Mistake } from "../models/Mistake";
import { VocabWord } from "../models/VocabWord";

export async function getLearnerContext(userId: string): Promise<string> {
  const [topMistakes, recentVocab] = await Promise.all([
    Mistake.find({ userId, resolved: false }).sort({ occurrenceCount: -1 }).limit(5).lean(),
    VocabWord.find({ userId }).sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  const mistakeLines = topMistakes.map(
    (m) =>
      `- ${m.category}: "${m.originalText}" (seen ${m.occurrenceCount}x) — correct form: "${m.correctedText}"`
  );

  const vocabLine = recentVocab.length
    ? `Recently taught words to reinforce naturally: ${recentVocab.map((v) => v.word).join(", ")}.`
    : "";

  return [mistakeLines.length ? mistakeLines.join("\n") : "", vocabLine].filter(Boolean).join("\n");
}
