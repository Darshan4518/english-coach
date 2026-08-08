import { Server, Socket } from "socket.io";
import { verifyToken } from "../utils/jwt";
import { Conversation } from "../models/Conversation";
import { Message } from "../models/Message";
import { streamCoachReply } from "../services/gemini.service";
import { buildSystemPrompt, getPictureScene } from "../services/coach-prompt.service";
import { parseCoachReply } from "../services/reply-parser.service";
import { getLearnerContext } from "../services/learner-context.service";
import { recordTurn } from "../services/progress.service";
import type { CoachMode } from "../types";

interface ChatSendPayload {
  conversationId?: string;
  mode: CoachMode;
  text: string;
}

export function registerChatSocket(io: Server): void {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) throw new Error("Missing token");
      const payload = verifyToken(token);
      socket.data.userId = payload.sub;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket: Socket) => {
    socket.on("chat:send", async (payload: ChatSendPayload) => {
      const userId = socket.data.userId as string;

      try {
        let conversation = payload.conversationId
          ? await Conversation.findOne({ _id: payload.conversationId, userId })
          : null;

        if (!conversation) {
          conversation = await Conversation.create({
            userId,
            mode: payload.mode,
            title: payload.text.slice(0, 60),
            lastMessageAt: new Date(),
          });
        }

        await Message.create({
          conversationId: conversation._id,
          role: "user",
          content: payload.text,
        });

        const history = await Message.find({ conversationId: conversation._id })
          .sort({ createdAt: 1 })
          .limit(20)
          .lean();

        // Everything except the user message just added above.
        const priorHistory = history.slice(0, -1);

        const geminiHistory = priorHistory.map((m) => ({
          role: (m.role === "coach" ? "model" : "user") as "model" | "user",
          parts: [{ text: m.content }],
        }));

        // Picture Description mode: the scene index is derived from how
        // many coach turns already happened, not stored anywhere - the
        // frontend computes the same index the same way to decide which
        // picture to display, so the two stay in sync without needing a
        // dedicated field on the message/conversation.
        const pictureScene =
          payload.mode === "picture-description"
            ? getPictureScene(priorHistory.filter((m) => m.role === "coach").length)
            : undefined;

        const learnerContext = await getLearnerContext(userId);
        const systemPrompt = buildSystemPrompt(payload.mode, learnerContext, pictureScene);

        let fullText = "";
        for await (const chunk of streamCoachReply(systemPrompt, geminiHistory, payload.text)) {
          fullText += chunk;
          socket.emit("chat:chunk", { conversationId: conversation._id.toString(), delta: chunk });
        }

        const parsed = parseCoachReply(fullText);

        const coachMessage = await Message.create({
          conversationId: conversation._id,
          role: "coach",
          content: fullText,
          correction: {
            hasError: parsed.hasMistake,
            originalQuote: parsed.mistakeQuote,
            corrected: parsed.corrected,
            natural: parsed.natural,
            explanation: parsed.explanation,
            vocabSuggestions: parsed.vocab,
            confidenceScore: parsed.confidenceScore,
          },
          nextQuestion: parsed.nextQuestion,
        });

        conversation.lastMessageAt = new Date();
        await conversation.save();

        await recordTurn(userId, payload.mode, parsed);

        socket.emit("chat:done", {
          conversationId: conversation._id.toString(),
          message: coachMessage,
        });
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("chat:send error", err);
        socket.emit("chat:error", { message: "Something went wrong. Please try again." });
      }
    });
  });
}
