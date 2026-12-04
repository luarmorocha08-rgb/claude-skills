import { and, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { isUuid } from "@/lib/access";
import { aiConfigured } from "@/lib/ai";
import type { DiagnosticResultT } from "@/lib/diagnostic";
import { getSegmentOptions } from "@/lib/queries/lookups";
import { DiagnosticView } from "./DiagnosticView";

export const metadata = { title: "Diagnóstico Comercial" };

export default async function DiagnosticPage({ searchParams }: { searchParams: Promise<{ id?: string; segmento?: string }> }) {
  const user = await requireUser("tools.view");
  const sp = await searchParams;
  const mine = user.isAdmin ? undefined : eq(schema.diagnostics.userId, user.id);
  const [segments, history, saved] = await Promise.all([
    getSegmentOptions(),
    db
      .select({ id: schema.diagnostics.id, companyName: schema.diagnostics.companyName, createdAt: schema.diagnostics.createdAt, source: schema.diagnostics.source, segmentName: schema.segments.name, maturity: schema.diagnostics.result })
      .from(schema.diagnostics)
      .leftJoin(schema.segments, eq(schema.segments.id, schema.diagnostics.segmentId))
      .where(eq(schema.diagnostics.userId, user.id))
      .orderBy(desc(schema.diagnostics.createdAt))
      .limit(12),
    sp.id && isUuid(sp.id) ? db.select().from(schema.diagnostics).where(and(eq(schema.diagnostics.id, sp.id), mine)).then((r) => r[0] ?? null) : null,
  ]);
  type Inputs = { size: "pequena" | "media" | "grande"; goal: "vender_mais" | "atender_melhor" | "economizar_tempo" | "organizar" | "presenca"; signals: string[]; notes?: string };
  return (
    <DiagnosticView
      segments={segments}
      aiReady={aiConfigured()}
      defaultSegmentId={sp.segmento && isUuid(sp.segmento) ? sp.segmento : undefined}
      history={history.map((h) => ({ id: h.id, companyName: h.companyName, createdAt: h.createdAt.toISOString(), source: h.source, segmentName: h.segmentName, maturity: (h.maturity as DiagnosticResultT).maturity }))}
      saved={saved ? { id: saved.id, segmentId: saved.segmentId, companyName: saved.companyName, source: saved.source, inputs: saved.inputs as Inputs, result: saved.result as DiagnosticResultT, createdAt: saved.createdAt.toISOString() } : null}
    />
  );
}
