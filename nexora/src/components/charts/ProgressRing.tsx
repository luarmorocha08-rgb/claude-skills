"use client";
import { motion } from "framer-motion";

export function ProgressRing({ value, max, size = 76, label }: { value: number; max: number; size?: number; label?: string }) {
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  const r = size / 2 - 6;
  const C = 2 * Math.PI * r;
  const done = pct >= 1;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label ?? "Progresso"}: ${value} de ${max}`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(229,231,235,0.07)" strokeWidth={6} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#00e676"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C * (1 - pct) }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ filter: done ? "drop-shadow(0 0 6px #00e676)" : undefined }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <span className="text-sm font-semibold tabular-nums">{Math.round(pct * 100)}%</span>
      </div>
    </div>
  );
}
