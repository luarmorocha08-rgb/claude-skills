"use client";
import { motion } from "framer-motion";
import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Tabs<T extends string>({ tabs, value, onChange, className, size = "md" }: { tabs: { value: T; label: ReactNode; count?: number }[]; value: T; onChange: (v: T) => void; className?: string; size?: "sm" | "md" }) {
  const id = useId();
  return (
    <div className={cn("flex gap-1 overflow-x-auto rounded-xl border border-line bg-white/[0.02] p-1 [scrollbar-width:none]", className)} role="tablist">
      {tabs.map((t) => (
        <button
          key={t.value}
          role="tab"
          aria-selected={value === t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "relative flex shrink-0 items-center gap-1.5 rounded-lg font-medium transition-colors",
            size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
            value === t.value ? "text-ink" : "text-fg-muted hover:text-fg",
          )}
        >
          {value === t.value && (
            <motion.span layoutId={`tab-${id}`} className="absolute inset-0 rounded-lg bg-neon shadow-[0_0_20px_-4px_rgba(0,230,118,0.7)]" transition={{ type: "spring", damping: 28, stiffness: 380 }} />
          )}
          <span className="relative">{t.label}</span>
          {t.count != null && <span className={cn("relative rounded-full px-1.5 text-[10px]", value === t.value ? "bg-ink/20" : "bg-white/10")}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
