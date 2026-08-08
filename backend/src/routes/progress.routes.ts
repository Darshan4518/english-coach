import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { getSummary, getDaily, getChallenge, addSessionTime } from "../controllers/progress.controller";

export const progressRoutes = Router();

progressRoutes.use(requireAuth);
progressRoutes.get("/summary", getSummary);
progressRoutes.get("/daily", getDaily);
progressRoutes.get("/challenge", getChallenge);
progressRoutes.post("/session-time", addSessionTime);
