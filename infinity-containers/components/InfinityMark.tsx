"use client";
import { motion } from "framer-motion";

const PATH = "M100 50 C 76 14, 24 14, 24 50 C 24 86, 76 86, 100 50 C 124 14, 176 14, 176 50 C 176 86, 124 86, 100 50 Z";

/** Traço do símbolo do infinito, usado como elemento gráfico animado. */
export function InfinityMark({
  className, duration = 2.4, loop = false, strokeWidth = 2, color = "#F28C00",
}: { className?: string; duration?: number; loop?: boolean; strokeWidth?: number; color?: string }) {
  return (
    <svg viewBox="0 0 200 100" fill="none" className={className} aria-hidden>
      <path d={PATH} stroke="currentColor" strokeOpacity={0.12} strokeWidth={strokeWidth} />
      <motion.path
        d={PATH}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        initial={{ pathLength: 0, pathOffset: 0 }}
        animate={loop ? { pathLength: [0, 0.45, 0], pathOffset: [0, 0.5, 1] } : { pathLength: 1 }}
        transition={loop ? { duration, repeat: Infinity, ease: "linear" } : { duration, ease: [0.65, 0, 0.35, 1] }}
      />
    </svg>
  );
}
