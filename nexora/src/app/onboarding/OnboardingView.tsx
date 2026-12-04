"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BarChart3, Layers, Rocket, Sparkles, Target, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { Mascot, type MascotMood } from "@/components/brand/Mascot";
import { AmbientBackground } from "@/components/effects/AmbientBackground";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/client";
import type { Permission } from "@/lib/permissions";

type Step = { icon: typeof Users; title: string; text: string; mood: MascotMood; perm?: Permission };

const MODULES: Step[] = [
  { icon: Users, title: "Clientes", text: "Cadastre empresas, registre contatos e acompanhe a linha do tempo de cada relacionamento.", mood: "happy" },
  { icon: Layers, title: "Serviços", text: "Registre cada entrega vinculada ao cliente e acompanhe tudo no quadro Kanban, da ideia à entrega.", mood: "thinking" },
  { icon: Sparkles, title: "Ferramentas Nexora", text: "Estratégias por segmento, roteiros, objeções e o Diagnóstico Comercial para preparar cada abordagem.", mood: "success", perm: "tools.view" },
  { icon: Target, title: "Estratégias", text: "Biblioteca de mensagens prontas para WhatsApp, Instagram, telefone, proposta e fechamento — com um clique para copiar.", mood: "wave", perm: "tools.view" },
  { icon: BarChart3, title: "Visão Geral e Relatórios", text: "Metas, ranking e indicadores em tempo real. Exporte relatórios em PDF e CSV quando precisar.", mood: "happy" },
];

export function OnboardingView({ firstName, permissions }: { firstName: string; permissions: Permission[] }) {
  const router = useRouter();
  const modules = MODULES.filter((m) => !m.perm || permissions.includes(m.perm));
  const [step, setStep] = useState(-1);
  const [loading, setLoading] = useState(false);
  const total = modules.length;

  const finish = async () => {
    setLoading(true);
    await api("/api/me/onboarding", { method: "POST" }).catch(() => {});
    router.replace("/dashboard");
    router.refresh();
  };

  const current = step >= 0 && step < total ? modules[step]! : null;
  const isEnd = step === total;

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-5 py-10">
      <AmbientBackground density={1.4} />
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-neon/10" />
      <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-neon/15 animate-spin-slow" />

      <div className="relative w-full max-w-2xl">
        <AnimatePresence mode="wait">
          {step === -1 && (
            <motion.div key="welcome" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="flex flex-col items-center text-center">
              <Mascot mood="wave" size={170} />
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.3em] text-neon">
                <LogoMark size={16} /> Primeiro acesso
              </motion.div>
              <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
                <span className="text-gradient">Bem-vindo à </span>
                <span className="text-neon-gradient">Nexora</span>
                <span className="text-gradient">, {firstName}.</span>
              </h1>
              <p className="mt-5 max-w-lg text-lg text-fg-muted">
                Ideias em soluções reais. <span className="text-fg">Vamos transformar oportunidades em resultados.</span>
              </p>
              <Button variant="primary" size="lg" className="mt-9" onClick={() => setStep(0)}>
                Conhecer a plataforma <ArrowRight className="h-4 w-4" />
              </Button>
              <button onClick={finish} className="mt-4 text-sm text-fg-subtle hover:text-fg">
                Pular apresentação
              </button>
            </motion.div>
          )}

          {current && (
            <motion.div key={step} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.35 }}>
              <div className="glass-strong energy-border relative overflow-hidden rounded-3xl p-8 md:p-10">
                <div className="flex flex-col items-center gap-8 md:flex-row">
                  <Mascot mood={current.mood} size={130} />
                  <div className="flex-1 text-center md:text-left">
                    <span className="inline-grid h-12 w-12 place-items-center rounded-2xl border border-neon/30 bg-neon/10 text-neon shadow-[0_0_30px_-8px_#00e676]">
                      <current.icon className="h-6 w-6" />
                    </span>
                    <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-fg-subtle">
                      Módulo {step + 1} de {total}
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-semibold">{current.title}</h2>
                    <p className="mt-3 text-fg-muted">{current.text}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {isEnd && (
            <motion.div key="end" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center text-center">
              <Mascot mood="success" size={160} />
              <h2 className="mt-4 font-display text-3xl font-semibold">Tudo pronto!</h2>
              <p className="mt-2 text-fg-muted">
                Dica: pressione <kbd className="rounded border border-line px-1.5 font-mono text-xs">⌘K</kbd> a qualquer momento para buscar e{" "}
                <kbd className="rounded border border-line px-1.5 font-mono text-xs">?</kbd> para ver os atalhos.
              </p>
              <Button variant="primary" size="lg" className="mt-8" onClick={finish} loading={loading} icon={<Rocket className="h-4 w-4" />}>
                Ir para a Visão Geral
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {step >= 0 && !isEnd && (
          <div className="mt-8 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} icon={<ArrowLeft className="h-4 w-4" />}>
              Voltar
            </Button>
            <div className="flex gap-1.5">
              {modules.map((_, i) => (
                <span key={i} className={`h-1.5 rounded-full transition-all ${i === step ? "w-6 bg-neon" : i < step ? "w-1.5 bg-neon/50" : "w-1.5 bg-white/15"}`} />
              ))}
            </div>
            <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
              {step === total - 1 ? "Concluir" : "Próximo"} <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
