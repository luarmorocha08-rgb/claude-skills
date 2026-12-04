import { db, schema } from "@/db";
import { apiUser } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { loadDelivery } from "@/lib/access";
import { notify } from "@/lib/events";
import { CommentInput } from "@/lib/validators";

type Ctx = { params: Promise<{ id: string }> };

export const POST = route<Ctx>(async (req, { params }) => {
  const user = await apiUser();
  const d = await loadDelivery(user, (await params).id);
  const { content } = await body(req, CommentInput);
  const [c] = await db.insert(schema.deliveryComments).values({ deliveryId: d.id, userId: user.id, content }).returning();
  const n = { actorId: user.id, type: "comment", title: `${user.name} comentou em ${d.title}`, body: content.slice(0, 140), link: `/servicos/${d.id}` };
  await notify({ userId: d.ownerId, ...n });
  if (d.createdBy !== d.ownerId) await notify({ userId: d.createdBy, ...n });
  return { comment: c };
});
