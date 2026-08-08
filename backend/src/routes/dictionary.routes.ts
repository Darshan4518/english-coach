import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import { listWords, addWord, deleteWord } from "../controllers/dictionary.controller";

export const dictionaryRoutes = Router();

dictionaryRoutes.use(requireAuth);
dictionaryRoutes.get("/", listWords);
dictionaryRoutes.post("/", addWord);
dictionaryRoutes.delete("/:id", deleteWord);
