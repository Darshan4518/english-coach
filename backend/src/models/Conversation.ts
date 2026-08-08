import { Schema, model, Document, Types } from "mongoose";
import type { CoachMode } from "../types";

export interface IConversation extends Document {
  userId: Types.ObjectId;
  mode: CoachMode;
  title: string;
  pinned: boolean;
  folder: string | null;
  lastMessageAt: Date;
  createdAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    mode: { type: String, required: true },
    title: { type: String, default: "New conversation" },
    pinned: { type: Boolean, default: false },
    folder: { type: String, default: null },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Conversation = model<IConversation>("Conversation", conversationSchema);
