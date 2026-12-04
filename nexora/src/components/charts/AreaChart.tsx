"use client";
import { motion } from "framer-motion";
import { useId, useMemo, useState } from "react";
import { niceMax, useSize } from "./useSize";

export type Point = { label: string; value: number; tip?: string };

/** Single-series area/line chart with crosshair tooltip. */
export function AreaChart({ data, color = "#00e676", height = 220, valueLabel = "", formatX = (s: string) => s }: { data: Point[]; color?: string; height?: number; valueLabel?: string; formatX?: (s: string) => string }) {
  const id = useId().replace(/:/g, "");
  const [ref, width] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const pad = { l: 34, r: 12, t: 14, b: 26 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...data.map((d) => d.value)));

  const pts = useMemo(
    () => data.map((d, i) => [pad.l + (data.length <= 1 ? w / 2 : (i / (data.length - 1)) * w), pad.t + h - (d.value / max) * h] as const),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, w, h, max],
  );
  const line = pts.map(([x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [px, py] = pts[i - 1]!;
    const cx = (px + x) / 2;
    return `C${cx},${py} ${cx},${y} ${x},${y}`;
  }).join(" ");
  const area = pts.length ? `${line} L${pts.at(-1)![0]},${pad.t + h} L${pts[0]![0]},${pad.t + h} Z` : "";
  const ticks = [0, 0.5, 1].map((f) => Math.round(max * f));
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(w / 70))));

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - pad.l;
    const i = Math.round((x / Math.max(1, w)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  return (
    <div ref={ref} className="relative w-full" style={{ height }}>
      {width > 0 && (
        <svg width={width} height={height} onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-none" role="img" aria-label={`Gráfico: ${valueLabel}`}>
          <defs>
            <linearGradient id={`fill${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity="0.32" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => {
            const y = pad.t + h - (t / max) * h;
            return (
              <g key={t}>
                <line x1={pad.l} x2={pad.l + w} y1={y} y2={y} stroke="rgba(229,231,235,0.06)" strokeDasharray={t === 0 ? undefined : "3 4"} />
                <text x={pad.l - 8} y={y + 3.5} textAnchor="end" className="fill-fg-subtle text-[10px] tabular-nums">{t}</text>
              </g>
            );
          })}
          {data.map((d, i) =>
            i % labelEvery === 0 || i === data.length - 1 ? (
              <text key={i} x={pts[i]![0]} y={height - 6} textAnchor="middle" className="fill-fg-subtle text-[10px]">{formatX(d.label)}</text>
            ) : null,
          )}
          <motion.path d={area} fill={`url(#fill${id})`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} />
          <motion.path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: "easeInOut" }} style={{ filter: `drop-shadow(0 0 6px ${color}88)` }} />
          {hover !== null && pts[hover] && (
            <g>
              <line x1={pts[hover][0]} x2={pts[hover][0]} y1={pad.t} y2={pad.t + h} stroke="rgba(229,231,235,0.25)" strokeDasharray="3 3" />
              <circle cx={pts[hover][0]} cy={pts[hover][1]} r={5} fill={color} stroke="#0a0d0b" strokeWidth={2} />
            </g>
          )}
        </svg>
      )}
      {hover !== null && pts[hover] && data[hover] && (
        <div
          className="glass-strong pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs"
          style={{ left: Math.min(Math.max(pts[hover][0], 60), width - 60), top: pts[hover][1] - 10 }}
        >
          <p className="text-fg-subtle">{data[hover].tip ?? formatX(data[hover].label)}</p>
          <p className="font-semibold text-fg tabular-nums">
            {data[hover].value} {valueLabel}
          </p>
        </div>
      )}
    </div>
  );
}
