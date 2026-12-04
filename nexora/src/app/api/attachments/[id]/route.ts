import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { route } from "@/lib/api";
import { loadDelivery } from "@/lib/access";

type Ctx = { params: Promise<{ id: string }> };

async function load(id: string) {
  const [a] = await db.select().from(schema.attachments).where(eq(schema.attachments.id, id));
  if (!a) throw new HttpError(404, "Arquivo não encontrado.");
  return a;
}

export const GET = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser();
  const a = await load((await params).id);
  await loadDelivery(user, a.deliveryId); // access check
  const inline = /^(image\/(png|jpe?g|gif|webp)|application\/pdf)$/.test(a.mime);
  return new Response(new Uint8Array(a.data), {
    headers: {
      "Content-Type": a.mime,
      "Content-Length": String(a.size),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(a.filename)}`,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
});

export const DELETE = route<Ctx>(async (_req, { params }) => {
  const user = await apiUser("services.edit");
  const a = await load((await params).id);
  await loadDelivery(user, a.deliveryId);
  if (a.uploadedBy !== user.id && !user.isAdmin) throw new HttpError(403, "Apenas quem enviou ou um administrador pode excluir.");
  await db.delete(schema.attachments).where(eq(schema.attachments.id, a.id));
  return { ok: true };
});
