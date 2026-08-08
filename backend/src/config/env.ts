import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production"]).default("development"),
  PORT: z.coerce.number().default(5000),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  JWT_SECRET: z.string().min(16, "JWT_SECRET must be at least 16 characters"),
  JWT_EXPIRES_IN: z.string().default("30d"),
  CLIENT_URL: z.string().default("http://localhost:3000"),
  GEMINI_API_KEY: z.string().min(1, "GEMINI_API_KEY is required"),
  GEMINI_MODEL: z.string().default("gemini-3.5-flash"),
  OWNER_NAME: z.string().default("Darshan"),
  OWNER_EMAIL: z.string().email(),
  OWNER_PASSWORD: z.string().optional(),
});

export const env = schema.parse(process.env);
