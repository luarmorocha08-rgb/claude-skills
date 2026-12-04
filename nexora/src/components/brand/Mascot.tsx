"use client";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

export type MascotMood = "idle" | "wave" | "happy" | "thinking" | "success" | "sleepy";

/**
 * Nexo — o robô da Nexora. Desenhado em SVG para ficar nítido em qualquer tamanho.
 * Movimentos: flutuação, piscar, brilho dos olhos, aceno e reações por humor.
 */
export function Mascot({ mood = "idle", size = 160, className, float = true }: { mood?: MascotMood; size?: number; className?: string; float?: boolean }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const [blink, setBlink] = useState(false);

  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        setBlink(true);
        setTimeout(() => setBlink(false), 140);
        loop();
      }, 2600 + Math.random() * 2600);
    };
    loop();
    return () => clearTimeout(t);
  }, [reduce]);

  const eyeColor = "#22ffa0";
  const waving = mood === "wave" || mood === "success";

  const eyes = () => {
    if (mood === "thinking")
      return (
        <motion.g animate={reduce ? undefined : { x: [-6, 6, -6] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
          <circle cx="80" cy="92" r="7" fill={eyeColor} />
          <circle cx="120" cy="92" r="7" fill={eyeColor} />
        </motion.g>
      );
    if (mood === "sleepy")
      return (
        <g stroke={eyeColor} strokeWidth="6" strokeLinecap="round">
          <path d="M70 94 L90 94" />
          <path d="M110 94 L130 94" />
        </g>
      );
    return (
      <g stroke={eyeColor} strokeWidth="7" strokeLinecap="round" fill="none">
        <path d="M68 98 Q80 80 92 98" />
        <path d="M108 98 Q120 80 132 98" />
      </g>
    );
  };

  return (
    <motion.div
      className={cn("relative select-none", className)}
      style={{ width: size, height: size * 1.2 }}
      animate={float && !reduce ? { y: [0, -7, 0] } : undefined}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <motion.div
        className="absolute inset-x-[15%] bottom-[2%] h-[8%] rounded-full bg-neon/30 blur-xl"
        animate={reduce ? undefined : { opacity: [0.35, 0.7, 0.35], scaleX: [1, 0.85, 1] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      <svg viewBox="0 0 200 240" width="100%" height="100%" className="relative overflow-visible">
        <defs>
          <linearGradient id={`shell${id}`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#f2f4f5" />
            <stop offset="0.45" stopColor="#a9b0b5" />
            <stop offset="1" stopColor="#4a5056" />
          </linearGradient>
          <linearGradient id={`dark${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2a2f2c" />
            <stop offset="1" stopColor="#0b0d0c" />
          </linearGradient>
          <radialGradient id={`visor${id}`} cx="0.35" cy="0.25" r="0.9">
            <stop offset="0" stopColor="#1c2621" />
            <stop offset="0.6" stopColor="#070a08" />
            <stop offset="1" stopColor="#020302" />
          </radialGradient>
          <filter id={`glow${id}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* left arm (static) */}
        <g>
          <rect x="34" y="160" width="22" height="50" rx="11" fill={`url(#dark${id})`} stroke="#3a403c" />
          <circle cx="45" cy="214" r="12" fill={`url(#shell${id})`} />
        </g>

        {/* right arm (waves) */}
        <motion.g
          style={{ originX: "150px", originY: "165px" }}
          animate={waving && !reduce ? { rotate: [0, -32, -12, -32, 0] } : { rotate: 0 }}
          transition={waving ? { duration: 1.6, repeat: mood === "wave" ? Infinity : 0, repeatDelay: 1.2, ease: "easeInOut" } : undefined}
        >
          <rect x="144" y="160" width="22" height="50" rx="11" fill={`url(#dark${id})`} stroke="#3a403c" />
          <circle cx="155" cy="214" r="12" fill={`url(#shell${id})`} />
        </motion.g>

        {/* body */}
        <path d="M56 156 Q100 140 144 156 L150 214 Q100 232 50 214 Z" fill={`url(#dark${id})`} stroke="#3a403c" />
        <path d="M70 160 Q100 150 130 160 L132 176 Q100 168 68 176 Z" fill={`url(#shell${id})`} opacity="0.85" />
        <g filter={`url(#glow${id})`} transform="translate(86 182) scale(0.44)">
          <path d="M6 56 L19 10 L31 10 L18 56 Z" fill="#00e676" />
          <path d="M19 10 L31 10 L46 54 L34 54 Z" fill="#00b25a" />
          <path d="M34 54 L47 8 L60 4 L46 54 Z" fill="#00e676" />
        </g>

        {/* neck */}
        <rect x="84" y="138" width="32" height="16" rx="6" fill="#1a1e1c" />

        {/* headphones */}
        {[30, 170].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="90" r="20" fill={`url(#dark${id})`} stroke="#3a403c" />
            <motion.circle
              cx={cx}
              cy="90"
              r="13"
              fill="none"
              stroke="#00e676"
              strokeWidth="3"
              filter={`url(#glow${id})`}
              animate={reduce ? undefined : { opacity: [0.45, 1, 0.45] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
          </g>
        ))}

        {/* head */}
        <ellipse cx="100" cy="88" rx="70" ry="60" fill={`url(#shell${id})`} />
        <ellipse cx="78" cy="46" rx="26" ry="9" fill="#fff" opacity="0.35" />
        <rect x="42" y="54" width="116" height="74" rx="36" fill={`url(#visor${id})`} stroke="#000" strokeWidth="2" />
        <path d="M58 66 Q80 58 106 60" stroke="#fff" strokeOpacity="0.12" strokeWidth="5" strokeLinecap="round" fill="none" />

        {/* eyes */}
        <motion.g
          filter={`url(#glow${id})`}
          style={{ originX: "100px", originY: "92px" }}
          animate={{ scaleY: blink ? 0.15 : 1 }}
          transition={{ duration: 0.08 }}
        >
          <motion.g animate={reduce ? undefined : { opacity: [0.85, 1, 0.85] }} transition={{ duration: 2.2, repeat: Infinity }}>
            {eyes()}
          </motion.g>
        </motion.g>

        {mood === "success" && !reduce && (
          <g fill="#00e676" filter={`url(#glow${id})`}>
            {[
              [24, 30],
              [176, 26],
              [186, 120],
            ].map(([x, y], i) => (
              <motion.path
                key={i}
                d={`M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z`}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 0.8] }}
                transition={{ duration: 0.6, delay: 0.2 + i * 0.15 }}
              />
            ))}
          </g>
        )}
      </svg>
    </motion.div>
  );
}
