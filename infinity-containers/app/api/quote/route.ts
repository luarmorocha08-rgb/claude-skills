import { NextResponse } from "next/server";
import { quoteSchema } from "@/lib/quote";
import { getSupabase } from "@/lib/supabase";

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Requisição inválida" }, { status: 400 });
  }
  const parsed = quoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Dados inválidos", fields: parsed.error.flatten().fieldErrors }, { status: 422 });
  }
  const { website, ...q } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // bot: finge sucesso

  const sb = getSupabase();
  if (!sb) {
    console.warn("[quote] Supabase não configurado — solicitação não armazenada:", q);
    return NextResponse.json({ ok: false, error: "storage_unavailable" }, { status: 503 });
  }
  const { error } = await sb.from("quotes").insert({ ...q, status: "novo" });
  if (error) {
    console.error("[quote] erro ao salvar:", error);
    return NextResponse.json({ ok: false, error: "storage_error" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
