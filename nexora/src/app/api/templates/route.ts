import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { can } from "@/lib/permissions";
import { TemplateInput } from "@/lib/validators";

export const POST = route(async (req) => {
  const user = await apiUser("tools.view");
  const { official, shared, ...input } = await body(req, TemplateInput);
  if (official && !can(user.permissions, "tools.manage")) throw new HttpError(403, "Apenas gestores podem criar modelos oficiais.");
  const [template] = await db
    .insert(schema.templates)
    .values({ ...input, ownerId: official ? null : user.id, shared: official ? true : shared })
    .returning();
  return { template };
});
