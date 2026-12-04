"use client";
import { CalendarRange } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Tabs } from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "today", label: "Hoje" },
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
  { value: "custom", label: "Personalizado" },
] as const;

export function PeriodFilter({ current, from, to }: { current: string; from: string; to: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [showCustom, setShowCustom] = useState(current === "custom");
  const [range, setRange] = useState({ from, to });

  const push = (params: Record<string, string | null>) => {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(params)) v === null ? next.delete(k) : next.set(k, v);
    start(() => router.push(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  return (
    <div className={cn("flex flex-wrap items-center gap-2 transition-opacity", pending && "opacity-60")}>
      <Tabs
        size="sm"
        tabs={OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
        value={showCustom ? "custom" : (current as (typeof OPTIONS)[number]["value"])}
        onChange={(v) => {
          if (v === "custom") return setShowCustom(true);
          setShowCustom(false);
          push({ p: v, from: null, to: null });
        }}
      />
      {showCustom && (
        <form
          className="flex items-center gap-1.5 rounded-xl border border-line bg-white/[0.02] p-1"
          onSubmit={(e) => {
            e.preventDefault();
            push({ p: "custom", from: range.from, to: range.to });
          }}
        >
          <CalendarRange className="ml-1.5 h-3.5 w-3.5 text-fg-subtle" />
          <input type="date" value={range.from} max={range.to} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} className="bg-transparent px-1 text-xs text-fg focus:outline-none" aria-label="Data inicial" />
          <span className="text-xs text-fg-subtle">→</span>
          <input type="date" value={range.to} min={range.from} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} className="bg-transparent px-1 text-xs text-fg focus:outline-none" aria-label="Data final" />
          <button className="rounded-lg bg-neon px-2.5 py-1 text-xs font-semibold text-ink">Aplicar</button>
        </form>
      )}
    </div>
  );
}
