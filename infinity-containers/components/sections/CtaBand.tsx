import Link from "next/link";
import { Reveal } from "../Reveal";
import { WhatsAppIcon } from "../Icons";
import { QUOTE_HREF } from "@/lib/site";

export function CtaBand({ title, text, wa }: { title: React.ReactNode; text: string; wa: string }) {
  return (
    <section className="py-20">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand to-brand-dark p-10 text-white shadow-glow sm:p-14">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl font-extrabold uppercase leading-tight text-white sm:text-4xl">{title}</h2>
                <p className="mt-3 text-white/85">{text}</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3">
                <a href={wa} target="_blank" rel="noopener" className="btn bg-white text-navy hover:-translate-y-0.5"><WhatsAppIcon className="h-5 w-5 text-whatsapp" />Falar no WhatsApp</a>
                <Link href={QUOTE_HREF} className="btn border border-white/40 text-white hover:bg-white/10">Solicitar orçamento</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
