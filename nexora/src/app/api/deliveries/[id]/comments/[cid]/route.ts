import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { route } from "@/lib/api";
import { loadDelivery } from "@/lib/access";

type Ctx = { params: Promise<{ id: string; cid: string }> };

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser();
  const { id, cid } = await params;
  const d = await loadDelivery(user, id);
  const [c] = await db.select().from(schema.deliveryComments).where(and(eq(schema.deliveryComments.id, cid), eq(schema.deliveryComments.deliveryId, d.id)));
  if (!c) throw new HttpError(404, "Comentário não encontrado.");
  if (c.userId !== user.id && !user.isAdmin) throw new HttpError(403, "Apenas o autor ou um administrador pode excluir.");
  await db.delete(schema.deliveryComments).where(eq(schema.deliveryComments.id, cid));
  return { ok: true };
});
