import { Schema, model, Document, Types } from "mongoose";

export interface IDailyProgress extends Document {
  userId: Types.ObjectId;
  date: string; // YYYY-MM-DD, local calendar day
  minutesPracticed: number;
  messagesExchanged: number;
  mistakesCorrected: number;
  newWordsLearned: number;
  averageConfidenceScore: number;
  technicalInterviewTurns: number;
  hrInterviewTurns: number;
  pronunciationTurns: number;
}

const dailyProgressSchema = new Schema<IDailyProgress>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  date: { type: String, required: true, index: true },
  minutesPracticed: { type: Number, default: 0 },
  messagesExchanged: { type: Number, default: 0 },
  mistakesCorrected: { type: Number, default: 0 },
  newWordsLearned: { type: Number, default: 0 },
  averageConfidenceScore: { type: Number, default: 0 },
  technicalInterviewTurns: { type: Number, default: 0 },
  hrInterviewTurns: { type: Number, default: 0 },
  pronunciationTurns: { type: Number, default: 0 },
});

dailyProgressSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyProgress = model<IDailyProgress>("DailyProgress", dailyProgressSchema);
