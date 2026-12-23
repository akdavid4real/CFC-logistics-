import "server-only";
import dns from "node:dns";
import net from "node:net";
import { neon } from "@neondatabase/serverless";

// Avoid Node.js 250ms IPv6 Happy Eyeballs timeout on high-latency / IPv4-only networks.
dns.setDefaultResultOrder("ipv4first");
net.setDefaultAutoSelectFamily(false);

export interface QueryResult<T> {
  rows: T[];
  rowCount: number;
}

/**
 * Each query is its own HTTP request, so BEGIN/COMMIT cannot span two calls.
 * Writes that must succeed or fail together belong in ONE statement (see the
 * `with ... insert ... update` queries in neon-repository.ts).
 */
export interface NeonHttpPool {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<QueryResult<T>>;
}

const g = globalThis as unknown as { __neonHttpPool?: NeonHttpPool };

export function getPool(): NeonHttpPool {
  if (!g.__neonHttpPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL is not set. Run `neon deploy` to pull Neon env vars.");
    }
    const sql = neon(connectionString);

    const runQuery = async <T = Record<string, unknown>>(
      text: string,
      params?: unknown[],
    ): Promise<QueryResult<T>> => {
      const rows = (await sql.query(text, params ?? [])) as T[];
      return { rows, rowCount: rows.length };
    };

    g.__neonHttpPool = { query: runQuery };
  }
  return g.__neonHttpPool;
}
