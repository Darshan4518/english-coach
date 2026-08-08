import { Schema, model, Document, Types } from "mongoose";

export interface IVocabWord extends Document {
  userId: Types.ObjectId;
  word: string;
  meaning: string;
  exampleSentence?: string;
  category: "general" | "business" | "technical" | "idiom";
  source: "chat" | "manual";
  timesReviewed: number;
  createdAt: Date;
}

const vocabWordSchema = new Schema<IVocabWord>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    word: { type: String, required: true },
    meaning: { type: String, required: true },
    exampleSentence: String,
    category: {
      type: String,
      enum: ["general", "business", "technical", "idiom"],
      default: "general",
    },
    source: { type: String, enum: ["chat", "manual"], default: "chat" },
    timesReviewed: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const VocabWord = model<IVocabWord>("VocabWord", vocabWordSchema);
