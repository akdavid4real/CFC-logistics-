# Supabase setup (when the project exists)

1. Create a Supabase project, then run `migrations/0001_init.sql` in the SQL editor.
2. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to the host's env vars (server-only, never `NEXT_PUBLIC_`).
3. Implement `src/lib/db/supabase-repository.ts` (class implementing `Repository`) and select it in `src/lib/db/index.ts` when those env vars are set.
4. Run `npm run create-admin` to seed the first staff account.

Why service role + no RLS policies: auth is custom, so Postgres cannot know who the user is. The browser never talks to Supabase; only our server does, and permissions are enforced in `src/lib/auth/dal.ts`.
