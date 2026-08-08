import { DailyProgress } from "../models/DailyProgress";
import { Mistake } from "../models/Mistake";
import { VocabWord } from "../models/VocabWord";
import { User } from "../models/User";
import type { ParsedCoachReply } from "./reply-parser.service";
import type { CoachMode } from "../types";

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const MODE_FIELD: Partial<Record<CoachMode, "technicalInterviewTurns" | "hrInterviewTurns" | "pronunciationTurns">> = {
  "interview-technical": "technicalInterviewTurns",
  "interview-hr": "hrInterviewTurns",
  pronunciation: "pronunciationTurns",
};

export async function recordTurn(
  userId: string,
  mode: CoachMode,
  parsed: ParsedCoachReply
): Promise<void> {
  const date = todayKey();

  const inc: Record<string, number> = { messagesExchanged: 1 };
  const modeField = MODE_FIELD[mode];
  if (modeField) inc[modeField] = 1;

  let progress = await DailyProgress.findOneAndUpdate(
    { userId, date },
    { $inc: inc, $setOnInsert: { userId, date } },
    { upsert: true, new: true }
  );

  if (parsed.hasMistake && parsed.corrected && parsed.mistakeQuote) {
    const existing = await Mistake.findOne({ userId, originalText: parsed.mistakeQuote });
    if (existing) {
      existing.occurrenceCount += 1;
      existing.lastSeenAt = new Date();
      await existing.save();
    } else {
      await Mistake.create({
        userId,
        originalText: parsed.mistakeQuote,
        correctedText: parsed.corrected,
        naturalText: parsed.natural,
        explanation: parsed.explanation,
        category: "grammar",
        occurrenceCount: 1,
        lastSeenAt: new Date(),
        resolved: false,
      });
    }
    progress = await DailyProgress.findOneAndUpdate(
      { userId, date },
      { $inc: { mistakesCorrected: 1 } },
      { new: true }
    );
  }

  if (parsed.vocab.length) {
    let newWords = 0;
    for (const v of parsed.vocab) {
      const exists = await VocabWord.findOne({ userId, word: v.word });
      if (!exists) {
        await VocabWord.create({
          userId,
          word: v.word,
          meaning: v.meaning,
          category: "general",
          source: "chat",
          timesReviewed: 0,
        });
        newWords += 1;
      }
    }
    if (newWords > 0) {
      progress = await DailyProgress.findOneAndUpdate(
        { userId, date },
        { $inc: { newWordsLearned: newWords } },
        { new: true }
      );
    }
  }

  if (typeof parsed.confidenceScore === "number" && progress) {
    const prevAvg = progress.averageConfidenceScore || 0;
    const prevCount = progress.messagesExchanged - 1;
    const newAvg =
      prevCount > 0
        ? (prevAvg * prevCount + parsed.confidenceScore) / (prevCount + 1)
        : parsed.confidenceScore;
    await DailyProgress.updateOne(
      { userId, date },
      { $set: { averageConfidenceScore: Math.round(newAvg) } }
    );
  }

  await updateStreak(userId, date);
}

async function updateStreak(userId: string, date: string): Promise<void> {
  const user = await User.findById(userId);
  if (!user) return;

  const last = user.lastActiveDate ? user.lastActiveDate.toISOString().slice(0, 10) : null;
  if (last === date) return; // already counted today

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  user.currentStreak = last === yesterdayKey ? user.currentStreak + 1 : 1;
  user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
  user.lastActiveDate = new Date();
  await user.save();
}
