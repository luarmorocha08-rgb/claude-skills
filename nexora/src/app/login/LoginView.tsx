"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BrainCircuit, Code2, Lock, Mail, ShieldCheck, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { Mascot } from "@/components/brand/Mascot";
import { AmbientBackground } from "@/components/effects/AmbientBackground";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { api } from "@/lib/client";

const HIGHLIGHTS = [
  { icon: Code2, title: "Clientes e entregas em um só lugar", text: "Cada serviço ligado ao perfil do cliente, com histórico completo." },
  { icon: BrainCircuit, title: "Central de Inteligência Comercial", text: "Estratégias por segmento, roteiros, objeções e diagnóstico comercial." },
  { icon: Zap, title: "Indicadores em tempo real", text: "Metas, ranking e desempenho alimentados pelo banco de dados." },
];

export function LoginView({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % HIGHLIGHTS.length), 4200);
    return () => clearInterval(t);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const r = await api<{ onboarding: boolean }>("/api/auth/login", { body: { email, password } });
      router.replace(r.onboarding ? "/onboarding" : next);
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  const H = HIGHLIGHTS[idx]!;

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-[1.15fr_1fr]">
      <AmbientBackground density={1.3} />

      <section className="relative hidden overflow-hidden border-r border-line lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo size={34} showTagline />
        <div className="relative">
          <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-neon/10 blur-3xl animate-breathe" />
          <motion.h1
            className="relative max-w-xl font-display text-5xl font-semibold leading-[1.05] tracking-tight xl:text-6xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-gradient">Transforme ideias</span>
            <br />
            <span className="text-gradient">em </span>
            <span className="text-neon-gradient">soluções reais.</span>
          </motion.h1>
          <p className="relative mt-5 max-w-md text-fg-muted">A central operacional, comercial e estratégica da Nexora. Acesso exclusivo para colaboradores.</p>

          <div className="relative mt-10 h-28 max-w-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35 }}
                className="glass card-sheen flex gap-4 rounded-2xl p-4"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-neon/10 text-neon">
                  <H.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{H.title}</p>
                  <p className="mt-1 text-sm text-fg-muted">{H.text}</p>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="mt-3 flex gap-1.5">
              {HIGHLIGHTS.map((_, i) => (
                <span key={i} className={`h-1 rounded-full transition-all ${i === idx ? "w-6 bg-neon" : "w-2 bg-white/15"}`} />
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6 text-[11px] uppercase tracking-[0.3em] text-fg-subtle">
          <span>Inovação</span>
          <span className="h-1 w-1 rounded-full bg-neon" />
          <span>Tecnologia</span>
          <span className="h-1 w-1 rounded-full bg-neon" />
          <span>Crescimento</span>
        </div>
        <div className="pointer-events-none absolute right-8 bottom-16">
          <Mascot mood="wave" size={230} />
        </div>
      </section>

      <section className="relative flex items-center justify-center px-5 py-10">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="glass-strong energy-border relative w-full max-w-[420px] overflow-hidden rounded-3xl p-8"
        >
          <div className="scan-line" />
          <div className="flex flex-col items-center text-center">
            <div className="relative lg:hidden">
              <Mascot mood="wave" size={96} />
            </div>
            <div className="relative hidden h-14 w-14 place-items-center rounded-2xl border border-neon/30 bg-neon/[0.06] shadow-[0_0_30px_-6px_rgba(0,230,118,0.6)] lg:grid">
              <LogoMark size={30} />
            </div>
            <h2 className="mt-5 font-display text-2xl font-semibold">Bem-vindo de volta</h2>
            <p className="mt-1.5 text-sm text-fg-muted">Entre com seu e-mail corporativo.</p>
          </div>

          <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
            <Field label="E-mail">
              <Input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@nexora.com.br" icon={<Mail className="h-4 w-4" />} autoFocus />
            </Field>
            <Field label="Senha">
              <Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" icon={<Lock className="h-4 w-4" />} />
            </Field>
            <AnimatePresence>
              {error && (
                <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
            <Button type="submit" variant="primary" size="lg" className="w-full justify-center" loading={loading}>
              Entrar na plataforma {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>
          <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-fg-subtle">
            <ShieldCheck className="h-3.5 w-3.5 text-neon" /> Acesso restrito. Contas criadas pelo administrador.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
