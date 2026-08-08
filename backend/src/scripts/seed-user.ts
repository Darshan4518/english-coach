import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "../config/db";
import { User } from "../models/User";
import { env } from "../config/env";

async function main() {
  if (!env.OWNER_PASSWORD) {
    // eslint-disable-next-line no-console
    console.error("Set OWNER_PASSWORD in your .env before running this script.");
    process.exit(1);
  }

  await connectDB();

  const passwordHash = await bcrypt.hash(env.OWNER_PASSWORD, 12);

  const user = await User.findOneAndUpdate(
    { email: env.OWNER_EMAIL.toLowerCase() },
    {
      name: env.OWNER_NAME,
      email: env.OWNER_EMAIL.toLowerCase(),
      passwordHash,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // eslint-disable-next-line no-console
  console.log(`Seeded user: ${user.email}`);
  // eslint-disable-next-line no-console
  console.log("You can now remove OWNER_PASSWORD from your .env file.");
  process.exit(0);
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});
