import { Schema, model, Document, Types } from "mongoose";

export interface IMistake extends Document {
  userId: Types.ObjectId;
  originalText: string;
  correctedText: string;
  naturalText?: string;
  explanation?: string;
  category: "grammar" | "vocabulary" | "pronunciation" | "structure";
  occurrenceCount: number;
  lastSeenAt: Date;
  resolved: boolean;
  createdAt: Date;
}

const mistakeSchema = new Schema<IMistake>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    originalText: { type: String, required: true },
    correctedText: { type: String, required: true },
    naturalText: String,
    explanation: String,
    category: {
      type: String,
      enum: ["grammar", "vocabulary", "pronunciation", "structure"],
      default: "grammar",
    },
    occurrenceCount: { type: Number, default: 1 },
    lastSeenAt: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Mistake = model<IMistake>("Mistake", mistakeSchema);
