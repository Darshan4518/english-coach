import { Schema, model, Document, Types } from "mongoose";

export interface IVocabSuggestion {
  word: string;
  meaning: string;
}

export interface ICorrection {
  hasError: boolean;
  originalQuote?: string;
  corrected?: string;
  natural?: string;
  explanation?: string;
  vocabSuggestions?: IVocabSuggestion[];
  confidenceScore?: number;
}

export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  role: "user" | "coach";
  content: string;
  correction?: ICorrection;
  nextQuestion?: string;
  bookmarked: boolean;
  createdAt: Date;
}

const messageSchema = new Schema<IMessage>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: "Conversation", required: true, index: true },
    role: { type: String, enum: ["user", "coach"], required: true },
    content: { type: String, required: true },
    correction: {
      hasError: { type: Boolean, default: false },
      originalQuote: String,
      corrected: String,
      natural: String,
      explanation: String,
      vocabSuggestions: [{ word: String, meaning: String, _id: false }],
      confidenceScore: Number,
    },
    nextQuestion: String,
    bookmarked: { type: Boolean, default: false, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const Message = model<IMessage>("Message", messageSchema);
