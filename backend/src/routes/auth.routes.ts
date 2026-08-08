import { Router } from "express";
import rateLimit from "express-rate-limit";
import { login, me } from "../controllers/auth.controller";
import { requireAuth } from "../middleware/auth.middleware";

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

export const authRoutes = Router();

authRoutes.post("/login", loginLimiter, login);
authRoutes.get("/me", requireAuth, me);
