"use client";
import { useEffect, useState } from "react";
import { InfinityMark } from "./InfinityMark";

/**
 * Abertura elegante na primeira visita da sessão.
 * A saída é feita por CSS (independe de JS), então nunca bloqueia o conteúdo.
 */
export function Preloader() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (sessionStorage.getItem("ic-intro")) return setShow(false);
    sessionStorage.setItem("ic-intro", "1");
    const t = setTimeout(() => setShow(false), 2400);
    return () => clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <div className="ic-intro fixed inset-0 z-[100] grid place-items-center bg-navy" aria-hidden>
      <div className="flex flex-col items-center">
        <InfinityMark className="w-40 text-white" duration={1.1} strokeWidth={3} />
        <p className="ic-intro-text mt-6 font-display text-xs font-semibold uppercase tracking-[0.38em] text-white/80">
          Infinity <span className="text-brand">Containers</span>
        </p>
      </div>
    </div>
  );
}
