import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { route } from "@/lib/api";
import { loadClient } from "@/lib/access";

type Ctx = { params: Promise<{ id: string; iid: string }> };

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser("clients.edit");
  const { id, iid } = await params;
  const client = await loadClient(user, id);
  const [i] = await db.select().from(schema.clientInteractions).where(and(eq(schema.clientInteractions.id, iid), eq(schema.clientInteractions.clientId, client.id)));
  if (!i) throw new HttpError(404, "Registro não encontrado.");
  if (i.userId !== user.id && !user.isAdmin) throw new HttpError(403, "Apenas o autor ou um administrador pode excluir.");
  await db.delete(schema.clientInteractions).where(eq(schema.clientInteractions.id, iid));
  return { ok: true };
});
