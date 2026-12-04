"use client";
import { motion } from "framer-motion";
import { useId } from "react";
import { cn } from "@/lib/utils";

const PATHS = [
  "M6 56 L19 10 L31 10 L18 56 Z",
  "M19 10 L31 10 L46 54 L34 54 Z",
  "M34 54 L47 8 L60 4 L46 54 Z",
];

/** Nexora "N" symbol. `build` plays the digital-construction animation. */
export function LogoMark({ size = 32, build = false, className }: { size?: number; build?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 60" className={cn("shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#00a854" />
          <stop offset="1" stopColor="#5cf2a5" />
        </linearGradient>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f7a43" />
          <stop offset="1" stopColor="#00c860" />
        </linearGradient>
        <filter id={`g${id}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#g${id})`}>
        {PATHS.map((d, i) => {
          const fill = i === 1 ? `url(#b${id})` : `url(#a${id})`;
          if (!build) return <path key={i} d={d} fill={fill} />;
          return (
            <motion.path
              key={i}
              d={d}
              stroke="#00e676"
              strokeWidth={1.2}
              initial={{ pathLength: 0, fillOpacity: 0, opacity: 0.2 }}
              animate={{ pathLength: 1, fillOpacity: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: 0.55, delay: i * 0.16, ease: "easeInOut" },
                fillOpacity: { duration: 0.35, delay: 0.45 + i * 0.16 },
                opacity: { duration: 0.2, delay: i * 0.16 },
              }}
              fill={fill}
            />
          );
        })}
      </g>
    </svg>
  );
}

export function Logo({ size = 30, showTagline = false, className }: { size?: number; showTagline?: boolean; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark size={size} />
      <div className="leading-none">
        <div className="font-display text-[1.15rem] font-semibold tracking-tight text-white">
          Nexora<span className="ml-0.5 align-super text-[0.5em] text-fg-subtle">®</span>
        </div>
        {showTagline && (
          <div className="mt-1 text-[0.58rem] font-medium uppercase tracking-[0.28em] text-fg-muted">
            Ideias em soluções <span className="text-neon">reais.</span>
          </div>
        )}
      </div>
    </div>
  );
}
