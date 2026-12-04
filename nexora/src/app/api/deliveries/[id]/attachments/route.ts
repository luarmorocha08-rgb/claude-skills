import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { route } from "@/lib/api";
import { loadDelivery } from "@/lib/access";
import { logActivity } from "@/lib/events";

type Ctx = { params: Promise<{ id: string }> };
const MAX = 10 * 1024 * 1024;
const BLOCKED = /\.(exe|bat|cmd|sh|msi|js|html?|svg)$/i;

export const POST = route<Ctx>(async (req, { params }) => {
  const user = await apiUser("services.edit");
  const d = await loadDelivery(user, (await params).id);
  const form = await req.formData().catch(() => null);
  const files = (form?.getAll("files") ?? []).filter((f): f is File => f instanceof File);
  if (!files.length) throw new HttpError(400, "Selecione ao menos um arquivo.");
  const saved = [];
  for (const f of files) {
    if (f.size > MAX) throw new HttpError(413, `"${f.name}" excede o limite de 10 MB.`);
    if (BLOCKED.test(f.name)) throw new HttpError(415, `Tipo de arquivo não permitido: ${f.name}`);
    const [a] = await db
      .insert(schema.attachments)
      .values({ deliveryId: d.id, uploadedBy: user.id, filename: f.name.slice(0, 200), mime: f.type || "application/octet-stream", size: f.size, data: Buffer.from(await f.arrayBuffer()) })
      .returning({ id: schema.attachments.id, filename: schema.attachments.filename, size: schema.attachments.size, mime: schema.attachments.mime, createdAt: schema.attachments.createdAt });
    saved.push(a);
  }
  await logActivity({ userId: user.id, entityType: "delivery", entityId: d.id, action: "attachment", summary: `anexou ${files.length} arquivo(s) em ${d.title}` });
  return { attachments: saved };
});
