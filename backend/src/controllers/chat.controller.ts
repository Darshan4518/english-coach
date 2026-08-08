import { Response } from "express";
import { Conversation } from "../models/Conversation";
import { Message } from "../models/Message";
import { asyncHandler, AppError } from "../utils/http";
import type { AuthedRequest } from "../middleware/auth.middleware";

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export const listConversations = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    const {
      search,
      folder,
      pinned,
    } = req.query as {
      search?: string;
      folder?: string;
      pinned?: string;
    };

    const query: Record<string, unknown> = {
      userId: req.userId,
    };

    if (search) {
      const re = {
        $regex: escapeRegex(search),
        $options: "i",
      };

      // Matching against mode too means searching "interview"
      // surfaces interview modes even when the generated title
      // doesn't literally contain the word.
      query.$or = [
        { title: re },
        { mode: re },
      ];
    }

    if (folder) {
      query.folder = folder === "**unfiled**" ? null : folder;
    }

    if (pinned === "true") {
      query.pinned = true;
    }

    const conversations = await Conversation.find(query)
      .sort({
        pinned: -1,
        lastMessageAt: -1,
      })
      .limit(100);

    res.json({ conversations });
  }
);

export const getMessages = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!conversation) {
      throw new AppError(404, "Conversation not found");
    }

    const messages = await Message.find({
      conversationId: conversation._id,
    }).sort({
      createdAt: 1,
    });

    res.json({
      conversation,
      messages,
    });
  }
);

export const updateConversation = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    const {
      pinned,
      folder,
    } = req.body as {
      pinned?: boolean;
      folder?: string | null;
    };

    const update: Record<string, unknown> = {};

    if (typeof pinned === "boolean") {
      update.pinned = pinned;
    }

    if (folder !== undefined) {
      update.folder = folder || null;
    }

    const conversation = await Conversation.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.userId,
      },
      update,
      {
        new: true,
      }
    );

    if (!conversation) {
      throw new AppError(404, "Conversation not found");
    }

    res.json({ conversation });
  }
);

export const deleteConversation = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!conversation) {
      throw new AppError(404, "Conversation not found");
    }

    // Delete all messages belonging to this conversation first.
    await Message.deleteMany({
      conversationId: conversation._id,
    });

    // Delete the conversation itself.
    await Conversation.deleteOne({
      _id: conversation._id,
      userId: req.userId,
    });

    res.json({
      success: true,
      message: "Conversation deleted successfully",
      conversationId: conversation._id,
    });
  }
);

export const listFolders = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    const folders = await Conversation.distinct(
      "folder",
      {
        userId: req.userId,
        folder: {
          $ne: null,
        },
      }
    );

    res.json({ folders });
  }
);

export const toggleBookmark = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    // Message has no direct userId, so ownership is verified through
    // its parent conversation - never trust a bare message id on its own.
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!conversation) {
      throw new AppError(404, "Message not found");
    }

    const message = await Message.findOne({
      _id: req.params.messageId,
      conversationId: conversation._id,
    });

    if (!message) {
      throw new AppError(404, "Message not found");
    }

    const {
      bookmarked,
    } = req.body as {
      bookmarked?: boolean;
    };

    message.bookmarked =
      typeof bookmarked === "boolean"
        ? bookmarked
        : !message.bookmarked;

    await message.save();

    res.json({ message });
  }
);

export const listBookmarkedMessages = asyncHandler(
  async (req: AuthedRequest, res: Response) => {
    const conversations = await Conversation.find({
      userId: req.userId,
    }).select("_id mode title").lean();

    const conversationById = new Map(
      conversations.map((c) => [
        c._id.toString(),
        c,
      ])
    );

    const conversationIds = conversations.map(
      (c) => c._id
    );

    const messages = await Message.find({
      conversationId: {
        $in: conversationIds,
      },
      bookmarked: true,
    })
      .sort({
        createdAt: -1,
      })
      .limit(100)
      .lean();

    const withContext = messages.map((m) => ({
      ...m,
      conversation:
        conversationById.get(
          m.conversationId.toString()
        ) ?? null,
    }));

    res.json({
      messages: withContext,
    });
  }
);

