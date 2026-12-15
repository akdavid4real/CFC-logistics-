/**
 * Creates the first staff account.
 *   ADMIN_EMAIL=you@cfc.com ADMIN_NAME="Your Name" ADMIN_PASSWORD='long-password' npm run create-admin
 *
 * Works against the local file DB today. When Supabase is added, getDb() points
 * at it automatically, so this same script seeds the real database.
 */
import { FileRepository } from "../src/lib/db/file-repository";
import bcrypt from "bcryptjs";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const name = process.env.ADMIN_NAME ?? "Admin";
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) {
    console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (and optionally ADMIN_NAME).");
    process.exit(1);
  }
  if (password.length < 10) {
    console.error("Use a password of at least 10 characters.");
    process.exit(1);
  }
  const db = new FileRepository();
  const user = await db.createStaff({
    email,
    name,
    role: "admin",
    passwordHash: await bcrypt.hash(password, 12),
  });
  console.log(`Created admin ${user.email}`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
