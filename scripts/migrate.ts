import { readFile } from "node:fs/promises";
import path from "node:path";
import { Client } from "pg";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) {
  console.error("Missing DATABASE_URL_UNPOOLED / DATABASE_URL");
  process.exit(1);
}

const sqlPath = path.join(process.cwd(), "supabase", "migrations", "0001_init.sql");
const sql = await readFile(sqlPath, "utf8");

const client = new Client({ connectionString: url });
await client.connect();
try {
  // Check if tables already exist so re-running is safe
  const { rows } = await client.query<{ exists: boolean }>(
    `select exists (
      select 1 from information_schema.tables
      where table_schema = 'public' and table_name = 'shipments'
    ) as exists`,
  );
  if (rows[0]?.exists) {
    console.log("Schema already exists (shipments table found). Skipping 0001_init.sql.");
  } else {
    await client.query(sql);
    console.log("Applied supabase/migrations/0001_init.sql to Neon Postgres.");
  }
} finally {
  await client.end();
}
