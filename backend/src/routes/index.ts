import { Router } from "express";
import { authRoutes } from "./auth.routes";
import { chatRoutes } from "./chat.routes";
import { dictionaryRoutes } from "./dictionary.routes";
import { progressRoutes } from "./progress.routes";

export const router = Router();

router.use("/auth", authRoutes);
router.use("/conversations", chatRoutes);
router.use("/dictionary", dictionaryRoutes);
router.use("/progress", progressRoutes);
