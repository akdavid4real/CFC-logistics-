import "server-only";
import { FileRepository } from "./file-repository";
import type { Repository } from "./repository";

// Keep one instance across hot reloads in dev so the write queue stays shared.
const g = globalThis as unknown as { __cfcRepo?: Repository };

/**
 * The only place that decides which storage backend is used.
 * When the Supabase project exists we add SupabaseRepository and pick it
 * here based on env vars. Nothing else in the app changes.
 */
export function getDb(): Repository {
  if (!g.__cfcRepo) {
    if (process.env.NODE_ENV === "production" && !process.env.ALLOW_FILE_DB) {
      throw new Error(
        "No production database configured. Add the Supabase repository (see supabase/README.md) " +
          "or set ALLOW_FILE_DB=1 for a single-server test deployment.",
      );
    }
    g.__cfcRepo = new FileRepository();
  }
  return g.__cfcRepo;
}
