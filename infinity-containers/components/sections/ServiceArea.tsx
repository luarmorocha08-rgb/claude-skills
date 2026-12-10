"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { Reveal } from "../Reveal";
import { WA } from "@/lib/site";
import { WhatsAppIcon } from "../Icons";
import type { City } from "@/lib/types";

const ServiceMap = dynamic(() => import("../ServiceMap"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[380px] w-full animate-shimmer bg-[linear-gradient(90deg,#DCE4EF_25%,#F4F7FB_50%,#DCE4EF_75%)] bg-[length:200%_100%]" />,
});

export function ServiceArea({ cities }: { cities: City[] }) {
  const [city, setCity] = useState("");
  return (
    <section id="atendimento" className="relative overflow-hidden bg-navy py-24 text-white sm:py-32">
      <div className="grid-lines pointer-events-none absolute inset-0" />
      <div className="container-x relative grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <Reveal><span className="eyebrow">Área de atendimento</span></Reveal>
          <Reveal delay={0.08}><h2 className="h-section mt-4 text-white">Levamos a solução <span className="text-brand">até você</span></h2></Reveal>
          <Reveal delay={0.16}>
            <p className="lead mt-5 !text-white/70">
              {cities.length ? "Confira as regiões que atendemos. Sua cidade não está na lista? Consulte a disponibilidade de entrega." : "Informe sua cidade e consulte a disponibilidade de entrega com a nossa equipe."}
            </p>
          </Reveal>
          {cities.length > 0 && (
            <Reveal delay={0.2}>
              <ul className="mt-6 flex flex-wrap gap-2">
                {cities.map((c) => (
                  <li key={c.id ?? c.name} className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-sm text-white/80"><MapPin size={14} className="text-brand" />{c.name} — {c.state}</li>
                ))}
              </ul>
            </Reveal>
          )}
          <Reveal delay={0.24}>
            <form
              className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row"
              onSubmit={(e) => { e.preventDefault(); if (city.trim()) window.open(WA.regiao(city.trim()), "_blank", "noopener"); }}
            >
              <label className="relative flex-1">
                <span className="sr-only">Sua cidade</span>
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="Sua cidade e estado" className="min-h-[48px] w-full rounded-full border border-white/15 bg-white/5 pl-11 pr-4 text-white outline-none placeholder:text-white/40 focus:border-brand" />
              </label>
              <button className="btn-whats"><WhatsAppIcon className="h-5 w-5" />Consultar entrega</button>
            </form>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-white/10 shadow-lift">
            <ServiceMap cities={cities} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
