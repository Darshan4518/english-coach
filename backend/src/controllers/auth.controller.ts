import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { signToken } from "../utils/jwt";
import { AppError, asyncHandler } from "../utils/http";
import type { AuthedRequest } from "../middleware/auth.middleware";

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email || !password) throw new AppError(400, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new AppError(401, "Invalid credentials");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, "Invalid credentials");

  const token = signToken({ sub: user.id, email: user.email });
  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, currentStreak: user.currentStreak },
  });
});

export const me = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const user = await User.findById(req.userId);
  if (!user) throw new AppError(404, "User not found");
  res.json({
    user: { id: user.id, name: user.name, email: user.email, currentStreak: user.currentStreak },
  });
});
