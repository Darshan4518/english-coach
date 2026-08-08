import { Router } from "express";
import { requireAuth } from "../middleware/auth.middleware";
import {
  listConversations,
  getMessages,
  updateConversation,
  listFolders,
  toggleBookmark,
  listBookmarkedMessages,
  deleteConversation,
} from "../controllers/chat.controller";

export const chatRoutes = Router();

chatRoutes.use(requireAuth);

// Literal paths registered before the /:id param routes, for readability
// (Express matches by method + segment count, so this ordering isn't
// strictly required here, but it's the clearer convention to follow).
chatRoutes.get("/", listConversations);
chatRoutes.get("/folders", listFolders);
chatRoutes.get("/bookmarks", listBookmarkedMessages);
chatRoutes.get("/:id/messages", getMessages);
chatRoutes.patch("/:id", updateConversation);
chatRoutes.patch("/:id/messages/:messageId/bookmark", toggleBookmark);
chatRoutes.delete("/:id", deleteConversation);
