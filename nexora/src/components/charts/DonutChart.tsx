"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { CATEGORICAL, OTHER_COLOR } from "@/lib/constants";

export type Slice = { name: string; value: number; color?: string };

/** Donut with legend (identity never color-alone) and hover detail. Folds >5 slices into "Outros". */
export function DonutChart({ data, size = 168, centerLabel = "total" }: { data: Slice[]; size?: number; centerLabel?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const sorted = [...data].filter((d) => d.value > 0).sort((a, b) => b.value - a.value);
  const top = sorted.slice(0, 5).map((d, i) => ({ ...d, color: d.color ?? CATEGORICAL[i]! }));
  const rest = sorted.slice(5).reduce((a, d) => a + d.value, 0);
  const slices = rest ? [...top, { name: "Outros", value: rest, color: OTHER_COLOR }] : top;
  const total = slices.reduce((a, d) => a + d.value, 0);
  const r = size / 2 - 10;
  const stroke = 16;
  const C = 2 * Math.PI * r;
  const gap = slices.length > 1 ? 2 : 0;
  let acc = 0;

  return (
    <div className="flex flex-col items-center gap-5 @container">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label="Distribuição por categoria">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(229,231,235,0.05)" strokeWidth={stroke} />
          {slices.map((s, i) => {
            const len = (s.value / total) * C;
            const dash = Math.max(0, len - gap);
            const off = -acc;
            acc += len;
            return (
              <motion.circle
                key={s.name}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={hover === i ? stroke + 4 : stroke}
                strokeDasharray={`${dash} ${C - dash}`}
                strokeDashoffset={off}
                initial={{ opacity: 0, strokeDasharray: `0 ${C}` }}
                animate={{ opacity: hover === null || hover === i ? 1 : 0.35, strokeDasharray: `${dash} ${C - dash}` }}
                transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                className="cursor-pointer"
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-display text-2xl font-semibold tabular-nums">{hover !== null ? slices[hover]!.value : total}</p>
            <p className="max-w-[90px] truncate text-[11px] text-fg-subtle">{hover !== null ? slices[hover]!.name : centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="w-full min-w-0 space-y-1.5">
        {slices.map((s, i) => (
          <li key={s.name} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} className="flex cursor-default items-center gap-2.5 rounded-lg px-2 py-1 text-sm transition hover:bg-white/[0.03]">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: s.color }} />
            <span className="flex-1 truncate text-fg-muted">{s.name}</span>
            <span className="tabular-nums text-fg">{s.value}</span>
            <span className="w-10 text-right text-xs tabular-nums text-fg-subtle">{Math.round((s.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
