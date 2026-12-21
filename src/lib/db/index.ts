import "server-only";
import { FileRepository } from "./file-repository";
import { NeonRepository } from "./neon-repository";
import type { Repository } from "./repository";

// Keep one instance across hot reloads in dev so the pool / write queue stays shared.
const g = globalThis as unknown as { __cfcRepo?: Repository };

/**
 * The only place that decides which storage backend is used.
 * Uses Neon Postgres when DATABASE_URL is configured; falls back to the local
 * FileRepository only in development when DATABASE_URL is unset.
 */
export function getDb(): Repository {
  if (!g.__cfcRepo) {
    if (process.env.DATABASE_URL) {
      g.__cfcRepo = new NeonRepository();
    } else if (process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_DB) {
      throw new Error(
        "No production database configured. Set DATABASE_URL (Neon Postgres) " +
          "or set ALLOW_FILE_DB=1 for a single-server test deployment.",
      );
    } else {
      g.__cfcRepo = new FileRepository();
    }
  }
  return g.__cfcRepo;
}
