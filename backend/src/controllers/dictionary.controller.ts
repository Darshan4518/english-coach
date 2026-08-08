import { Response } from "express";
import { VocabWord } from "../models/VocabWord";
import { asyncHandler } from "../utils/http";
import type { AuthedRequest } from "../middleware/auth.middleware";

export const listWords = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const words = await VocabWord.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json({ words });
});

export const addWord = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { word, meaning, exampleSentence, category } = req.body as {
    word?: string;
    meaning?: string;
    exampleSentence?: string;
    category?: string;
  };

  const created = await VocabWord.create({
    userId: req.userId,
    word,
    meaning,
    exampleSentence,
    category: category || "general",
    source: "manual",
    timesReviewed: 0,
  });
  res.status(201).json({ word: created });
});

export const deleteWord = asyncHandler(async (req: AuthedRequest, res: Response) => {
  await VocabWord.deleteOne({ _id: req.params.id, userId: req.userId });
  res.status(204).send();
});
