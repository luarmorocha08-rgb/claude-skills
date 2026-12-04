import { db, schema } from "@/db";
import { apiUser, HttpError } from "@/lib/auth";
import { body, route } from "@/lib/api";
import { AiError, aiConfigured, aiDiagnostic } from "@/lib/ai";
import { DiagnosticInput, runDiagnostic } from "@/lib/diagnostic";
import { logActivity } from "@/lib/events";
import { getCatalogNames, getSegmentContext } from "@/lib/queries/diagnostic";

export const maxDuration = 60;

export const POST = route(async (req) => {
  const user = await apiUser("tools.view");
  const input = await body(req, DiagnosticInput);
  const seg = await getSegmentContext(input.segmentId);
  if (!seg) throw new HttpError(422, "Segmento não encontrado.");

  let result;
  let source = "regras";
  if (input.mode === "ia") {
    if (!aiConfigured()) throw new HttpError(409, "A integração com IA não está configurada. Use o modo por regras ou peça ao administrador para configurar a chave da API.");
    try {
      result = await aiDiagnostic(input, seg, await getCatalogNames());
      source = "ia";
    } catch (e) {
      console.error("[diagnostic:ai]", e);
      throw new HttpError(502, e instanceof AiError ? e.message : "Falha ao consultar a IA. Tente novamente ou use o modo por regras.");
    }
  } else {
    result = runDiagnostic(input, seg);
  }

  const [saved] = await db
    .insert(schema.diagnostics)
    .values({ userId: user.id, segmentId: seg.id, companyName: input.companyName, inputs: { size: input.size, goal: input.goal, signals: input.signals, notes: input.notes }, result, source })
    .returning({ id: schema.diagnostics.id, createdAt: schema.diagnostics.createdAt });
  await logActivity({ userId: user.id, entityType: "diagnostic", entityId: saved!.id, action: "created", summary: `gerou um diagnóstico comercial para ${input.companyName}` });
  return { id: saved!.id, source, result };
});
