import { Clock, MessageCircle, ShieldCheck } from "lucide-react";
import { QuoteForm } from "../QuoteForm";
import { Reveal } from "../Reveal";
import { InstagramIcon, WhatsAppIcon } from "../Icons";
import { SITE } from "@/lib/site";

export function QuoteSection({ models }: { models: string[] }) {
  return (
    <section id="orcamento" className="relative overflow-hidden bg-cloud py-24 sm:py-32">
      <div className="ribs pointer-events-none absolute inset-0" />
      <div className="container-x relative grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><span className="eyebrow">Orçamento</span></Reveal>
          <Reveal delay={0.08}><h2 className="h-section mt-4">Solicite seu <span className="text-brand">orçamento</span></h2></Reveal>
          <Reveal delay={0.16}><p className="lead mt-5">Conte o que você precisa. Nossa equipe comercial retorna com as opções, condições e disponibilidade.</p></Reveal>
          <Reveal delay={0.22}>
            <ul className="mt-8 space-y-4">
              {[
                { icon: MessageCircle, t: "Atendimento consultivo", d: "Ajudamos a escolher o modelo certo." },
                { icon: Clock, t: "Resposta ágil", d: "Retorno rápido pela equipe comercial." },
                { icon: ShieldCheck, t: "Sem compromisso", d: "Receba a proposta e decida com calma." },
              ].map((i) => (
                <li key={i.t} className="flex gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-navy text-brand"><i.icon size={20} /></span>
                  <div><p className="font-display font-bold text-navy">{i.t}</p><p className="text-sm text-graphite/70">{i.d}</p></div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.28}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={SITE.whatsappLink} target="_blank" rel="noopener" className="btn-whats"><WhatsAppIcon className="h-5 w-5" />{SITE.whatsappDisplay}</a>
              <a href={SITE.instagram} target="_blank" rel="noopener" className="btn-outline"><InstagramIcon className="h-4 w-4" />Instagram</a>
            </div>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="rounded-[2rem] border border-navy/5 bg-white p-6 shadow-lift sm:p-10">
            <QuoteForm models={models} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
