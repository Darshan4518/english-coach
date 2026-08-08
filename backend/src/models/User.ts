import { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: Date | null;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, default: "Darshan" },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: null },
  },
  { timestamps: true }
);

export const User = model<IUser>("User", userSchema);
