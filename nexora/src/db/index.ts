import "server-only";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __nexoraSql: ReturnType<typeof postgres> | undefined;
}

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não configurada. Veja .env.example.");
  return postgres(url, {
    max: process.env.NODE_ENV === "production" ? 5 : 10,
    idle_timeout: 20,
    // Neon pooled endpoints (PgBouncer) do not support prepared statements.
    prepare: !/pooler|neon\.tech/.test(url),
  });
}

const sql = globalThis.__nexoraSql ?? createClient();
if (process.env.NODE_ENV !== "production") globalThis.__nexoraSql = sql;

export const db = drizzle(sql, { schema });
export { schema };
