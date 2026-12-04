import "dotenv/config";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/db/schema";

export function connect() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não configurada (.env)");
  const sql = postgres(url, { max: 1, prepare: !/pooler|neon\.tech/.test(url), onnotice: () => {} });
  return { sql, db: drizzle(sql, { schema }), schema };
}
