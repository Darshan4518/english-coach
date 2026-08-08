import { Response } from "express";
import { DailyProgress } from "../models/DailyProgress";
import { User } from "../models/User";
import { Mistake } from "../models/Mistake";
import { VocabWord } from "../models/VocabWord";
import { getTodaysChallenge } from "../services/coach-prompt.service";
import { asyncHandler } from "../utils/http";
import type { AuthedRequest } from "../middleware/auth.middleware";

export const getSummary = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const user = await User.findById(req.userId);
  const [totalWords, totalMistakesTracked, mistakesResolved, minutesAgg] = await Promise.all([
    VocabWord.countDocuments({ userId: req.userId }),
    Mistake.countDocuments({ userId: req.userId }),
    Mistake.countDocuments({ userId: req.userId, resolved: true }),
    DailyProgress.aggregate([
      { $match: { userId: user?._id } },
      { $group: { _id: null, total: { $sum: "$minutesPracticed" } } },
    ]),
  ]);

  res.json({
    currentStreak: user?.currentStreak ?? 0,
    longestStreak: user?.longestStreak ?? 0,
    totalWordsLearned: totalWords,
    totalMistakesTracked,
    mistakesResolved,
    totalMinutesPracticed: minutesAgg[0]?.total ?? 0,
  });
});

export const getDaily = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const days = Math.min(Number(req.query.days) || 7, 90);
  const since = new Date();
  since.setDate(since.getDate() - days);
  const sinceKey = since.toISOString().slice(0, 10);

  const entries = await DailyProgress.find({
    userId: req.userId,
    date: { $gte: sinceKey },
  }).sort({ date: 1 });

  res.json({ entries });
});

export const getChallenge = asyncHandler(async (_req: AuthedRequest, res: Response) => {
  res.json(getTodaysChallenge());
});

// Called every ~60s from an active chat session (see use-session-timer.ts
// on the frontend) rather than trying to catch a single "session ended"
// event on unmount - that would need sendBeacon, which can't carry the
// normal Authorization header, and can be missed entirely if the tab is
// just closed. Periodic ticks from a normal authenticated request are
// simpler and more reliable, at the cost of being an approximation rather
// than exact wall-clock time.
export const addSessionTime = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { minutes } = req.body as { minutes?: number };
  const inc = Math.max(0, Math.min(5, Number(minutes) || 0)); // clamp against a bad/malicious value
  if (inc <= 0) {
    res.status(204).send();
    return;
  }

  const date = new Date().toISOString().slice(0, 10);
  await DailyProgress.findOneAndUpdate(
    { userId: req.userId, date },
    { $inc: { minutesPracticed: inc }, $setOnInsert: { userId: req.userId, date } },
    { upsert: true }
  );
  res.status(204).send();
});
