import assert from "node:assert/strict";
import { test } from "node:test";
import { DiagnosticInput, DiagnosticResult, runDiagnostic, SIGNAL_KEYS, type SegmentContext } from "../src/lib/diagnostic";

const seg: SegmentContext = { name: "Restaurantes", approach: ["Visite fora do horário de pico."], arguments: ["Delivery próprio evita taxas de marketplace."], services: ["Site profissional", "Chatbot inteligente"] };
const base = { companyName: "Cantina Teste", size: "pequena" as const, goal: "vender_mais" as const };

test("no signals → high maturity and a safe default recommendation", () => {
  const r = runDiagnostic({ ...base, signals: [] }, seg);
  assert.equal(r.maturity, 100);
  assert.equal(r.problems.length, 0);
  assert.ok(r.services.length > 0);
  DiagnosticResult.parse(r);
});

test("all signals → lowest maturity and a problem per signal", () => {
  const r = runDiagnostic({ ...base, signals: [...SIGNAL_KEYS] }, seg);
  assert.equal(r.maturity, 5);
  assert.equal(r.level, "Muito inicial");
  assert.equal(r.problems.length, SIGNAL_KEYS.length);
  assert.ok(r.services.length <= 4, "small companies get at most 4 services");
  DiagnosticResult.parse(r);
});

test("WhatsApp-related signals rank AI attendance first", () => {
  const r = runDiagnostic({ ...base, goal: "atender_melhor", signals: ["whatsapp_manual", "demora_resposta", "alto_volume"] }, seg);
  assert.equal(r.services[0]!.name, "Atendimento automatizado");
  assert.equal(r.services[0]!.priority, "alta");
  assert.match(r.summary, /Cantina Teste/);
});

test("goal changes the ranking for the same signals", () => {
  const signals = ["sem_site", "sem_followup", "planilhas"] as const;
  const sales = runDiagnostic({ ...base, goal: "vender_mais", signals: [...signals] }, seg);
  const org = runDiagnostic({ ...base, goal: "organizar", signals: [...signals] }, seg);
  assert.notDeepEqual(sales.services.map((s) => s.name), org.services.map((s) => s.name));
});

test("duplicate signals do not double-count", () => {
  const a = runDiagnostic({ ...base, signals: ["sem_site"] }, seg);
  const b = runDiagnostic({ ...base, signals: ["sem_site", "sem_site"] }, seg);
  assert.equal(a.maturity, b.maturity);
});

test("input schema validates required fields and unknown signals", () => {
  assert.equal(DiagnosticInput.safeParse({ companyName: "X", segmentId: "nope" }).success, false);
  assert.equal(DiagnosticInput.safeParse({ companyName: "Empresa", segmentId: crypto.randomUUID(), signals: ["inexistente"] }).success, false);
  const ok = DiagnosticInput.parse({ companyName: "Empresa", segmentId: crypto.randomUUID() });
  assert.equal(ok.mode, "regras");
  assert.deepEqual(ok.signals, []);
});
