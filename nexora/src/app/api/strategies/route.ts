import { and, eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { StrategyInput } from "@/lib/validators";

export const POST = route(async (req) => {
  const user = await apiUser("tools.manage");
  const input = await body(req, StrategyInput);
  const [{ max }] = await db
    .select({ max: sql<number>`coalesce(max(${schema.strategies.sort}), 0)` })
    .from(schema.strategies)
    .where(and(eq(schema.strategies.segmentId, input.segmentId), eq(schema.strategies.section, input.section)));
  const [strategy] = await db.insert(schema.strategies).values({ ...input, sort: Number(max) + 1, createdBy: user.id }).returning();
  return { strategy };
});
