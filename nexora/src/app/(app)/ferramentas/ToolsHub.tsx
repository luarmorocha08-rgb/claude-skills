"use client";
import { motion } from "framer-motion";
import { ArrowUpRight, BookOpenText, Bot, Plus, Radar, Star, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SegmentForm } from "@/components/forms/SegmentForm";
import { useCan } from "@/components/shell/UserContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { useFeedback } from "@/components/ui/Feedback";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { api } from "@/lib/client";
import { cn, relativeTime } from "@/lib/utils";

type Segment = { id: string; slug: string; name: string; icon: string; tagline: string | null; marketSize: string | null; strategies: number; clients: number; favorite: boolean };

export function ToolsHub({ segments, recent, templateCount, aiReady }: { segments: Segment[]; recent: { id: string; companyName: string; createdAt: string; source: string; segmentName: string | null }[]; templateCount: number; aiReady: boolean }) {
  const can = useCan();
  const router = useRouter();
  const { toast } = useFeedback();
  const [creating, setCreating] = useState(false);
  const [favs, setFavs] = useState(() => new Set(segments.filter((s) => s.favorite).map((s) => s.id)));
  const sorted = [...segments].sort((a, b) => Number(favs.has(b.id)) - Number(favs.has(a.id)));

  const toggleFav = async (id: string) => {
    const next = new Set(favs);
    next.has(id) ? next.delete(id) : next.add(id);
    setFavs(next);
    try {
      await api("/api/favorites", { method: "POST", body: { entityType: "segment", entityId: id } });
      router.refresh();
    } catch (e) {
      setFavs(favs);
      toast({ kind: "error", title: "Erro ao favoritar", description: (e as Error).message });
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Central de Inteligência Comercial"
        title="Ferramentas"
        description="Tudo o que você precisa para abordar, conduzir e fechar negócios em cada segmento."
        actions={can("tools.manage") && <Button variant="primary" icon={<Plus className="h-4 w-4" />} onClick={() => setCreating(true)}>Novo segmento</Button>}
      />

      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <Link href="/ferramentas/diagnostico" className="group">
          <Card interactive className="energy-border relative h-full overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-neon/15 blur-3xl" />
            <div className="relative flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-neon/30 bg-neon/10 text-neon"><Radar className="h-6 w-6" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-semibold">Diagnóstico Comercial</h3>
                  <ArrowUpRight className="h-4 w-4 text-fg-subtle transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neon" />
                </div>
                <p className="mt-1 text-sm text-fg-muted">Informe o segmento e as características da empresa e receba problemas, oportunidades, serviços e abordagem recomendados.</p>
                <p className={cn("mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px]", aiReady ? "border-neon/30 text-neon" : "border-line text-fg-subtle")}>
                  <Bot className="h-3.5 w-3.5" /> {aiReady ? "IA disponível" : "Motor de regras · IA não configurada"}
                </p>
              </div>
            </div>
          </Card>
        </Link>
        <Link href="/estrategias" className="group">
          <Card interactive className="relative h-full overflow-hidden p-6">
            <div className="relative flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-info/30 bg-info/10 text-info"><BookOpenText className="h-6 w-6" /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-lg font-semibold">Biblioteca de abordagens</h3>
                  <ArrowUpRight className="h-4 w-4 text-fg-subtle transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-neon" />
                </div>
                <p className="mt-1 text-sm text-fg-muted">{templateCount} modelos prontos para WhatsApp, Instagram, telefone, proposta, follow-up e fechamento.</p>
              </div>
            </div>
          </Card>
        </Link>
      </div>

      <div className="mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold">Segmentos</h2>
          <p className="text-sm text-fg-subtle">Dores, oportunidades, roteiros e argumentos por tipo de negócio.</p>
        </div>
      </div>

      {segments.length === 0 ? (
        <Card><EmptyState title="Nenhum segmento cadastrado" description="Cadastre o primeiro segmento para montar a inteligência comercial." /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {sorted.map((s, i) => (
            <motion.div key={s.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }}>
              <Link href={`/ferramentas/${s.slug}`} className="group block h-full">
                <Card interactive className="card-sheen relative flex h-full flex-col p-5">
                  <button
                    onClick={(e) => { e.preventDefault(); toggleFav(s.id); }}
                    className={cn("absolute right-4 top-4 rounded-lg p-1.5 transition", favs.has(s.id) ? "text-warning" : "text-fg-subtle opacity-0 hover:text-warning group-hover:opacity-100")}
                    aria-label={favs.has(s.id) ? "Remover dos favoritos" : "Favoritar"}
                  >
                    <Star className="h-4 w-4" fill={favs.has(s.id) ? "currentColor" : "none"} />
                  </button>
                  <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-line bg-gradient-to-br from-neon/15 to-transparent text-neon transition group-hover:scale-105 group-hover:border-neon/40 group-hover:shadow-[0_0_24px_-6px_rgba(0,230,118,0.6)]">
                    <Icon name={s.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="font-display text-base font-semibold">{s.name}</h3>
                  <p className="mt-1 line-clamp-2 flex-1 text-sm text-fg-muted">{s.tagline ?? "Sem descrição."}</p>
                  <div className="mt-4 flex items-center gap-3 border-t border-line pt-3 text-[11px] text-fg-subtle">
                    <span>{s.strategies} conteúdo{s.strategies === 1 ? "" : "s"}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {s.clients} cliente{s.clients === 1 ? "" : "s"}</span>
                    <ArrowUpRight className="ml-auto h-4 w-4 transition group-hover:text-neon" />
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {recent.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 font-display text-lg font-semibold">Seus diagnósticos recentes</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {recent.map((r) => (
              <Link key={r.id} href={`/ferramentas/diagnostico?id=${r.id}`}>
                <Card interactive className="p-4">
                  <p className="truncate font-medium">{r.companyName}</p>
                  <p className="text-xs text-fg-subtle">{r.segmentName ?? "—"} · {r.source === "ia" ? "IA" : "Regras"} · {relativeTime(r.createdAt)}</p>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      <SegmentForm open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
