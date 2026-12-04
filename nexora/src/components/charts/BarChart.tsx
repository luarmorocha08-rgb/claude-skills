"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { niceMax, useSize } from "./useSize";

export type Bar = { label: string; value: number; tip?: string };

/** Vertical single-series bars, 4px rounded tops anchored to baseline, 2px gaps, per-bar tooltip. */
export function BarChart({ data, color = "#00e676", height = 220, valueLabel = "", formatX = (s: string) => s }: { data: Bar[]; color?: string; height?: number; valueLabel?: string; formatX?: (s: string) => string }) {
  const [ref, width] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 34, r: 8, t: 14, b: 26 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));
  const slot = data.length ? w / data.length : 0;
  const bw = Math.max(2, Math.min(28, slot - 2));
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 60))));

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} role="img" aria-label={`Gráfico de barras: ${valueLabel}`}>
          {ticks.map((t) => {
            const y = pad.t + h - (t / max) * h;
            return (
              <g key={t}>
                <line x1={pad.l} x2={pad.l + w} y1={y} y2={y} stroke="rgba(229,231,235,0.06)" strokeDasharray={t === 0 ? undefined : "3 4"} />
                <text x={pad.l - 8} y={y + 3.5} textAnchor="end" className="fill-fg-subtle text-[10px] tabular-nums">{t}</text>
              </g>
            );
          })}
          {data.map((d, i) => {
            const bh = (d.value / max) * h;
            const x = pad.l + i * slot + (slot - bw) / 2;
            const y = pad.t + h - bh;
            const r = Math.min(4, bw / 2, bh);
            const path = bh <= 0 ? "" : `M${x},${pad.t + h} L${x},${y + r} Q${x},${y} ${x + r},${y} L${x + bw - r},${y} Q${x + bw},${y} ${x + bw},${y + r} L${x + bw},${pad.t + h} Z`;
            return (
              <g key={i} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
                <rect x={pad.l + i * slot} y={pad.t} width={slot} height={h} fill="transparent" />
                {path && (
                  <motion.path
                    d={path}
                    fill={color}
                    fillOpacity={hover === null || hover === i ? 0.9 : 0.35}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    style={{ originY: 1, transformBox: "fill-box" }}
                    transition={{ duration: 0.6, delay: i * 0.02, ease: [0.22, 1, 0.36, 1] }}
                  />
                )}
                {(i % labelEvery === 0 || i === data.length - 1) && (
                  <text x={x + bw / 2} y={height - 6} textAnchor="middle" className="fill-fg-subtle text-[10px]">{formatX(d.label)}</text>
                )}
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && data[hover] && (
        <div
          className="glass-strong pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs"
          style={{ left: Math.min(Math.max(pad.l + hover * slot + slot / 2, 60), width - 60), top: pad.t + h - (data[hover].value / max) * h - 8 }}
        >
          <p className="text-fg-subtle">{data[hover].tip ?? formatX(data[hover].label)}</p>
          <p className="font-semibold tabular-nums">{data[hover].value} {valueLabel}</p>
        </div>
      )}
    </div>
  );
}
