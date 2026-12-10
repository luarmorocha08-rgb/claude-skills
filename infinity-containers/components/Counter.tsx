"use client";
import { animate, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** Contador animado — usado apenas com números reais cadastrados no painel. */
export function Counter({ value, suffix }: { value: number; suffix?: string | null }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, value]);
  return <span ref={ref}>{n.toLocaleString("pt-BR")}{suffix}</span>;
}
