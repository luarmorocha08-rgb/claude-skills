import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { GoalsInput } from "@/lib/validators";

export const PATCH = route(async (req) => {
  await apiUser("settings.manage");
  const goals = await body(req, GoalsInput);
  await db.insert(schema.settings).values({ key: "goals", value: goals }).onConflictDoUpdate({ target: schema.settings.key, set: { value: goals } });
  return { goals };
});
