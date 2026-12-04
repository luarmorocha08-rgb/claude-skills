"use client";
import { useEffect, useRef } from "react";

/** Fixed ambient layer: tech grid, drifting green halos and a lightweight particle field. */
export function AmbientBackground({ density = 1 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; t: number };
    let ps: P[] = [];

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(70, (w * h) / 26000) * density);
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.05 - Math.random() * 0.18,
        r: 0.6 + Math.random() * 1.6,
        a: 0.15 + Math.random() * 0.55,
        t: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        p.t += 0.015;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        const alpha = p.a * (0.6 + 0.4 * Math.sin(p.t));
        ctx.beginPath();
        ctx.fillStyle = `rgba(0,230,118,${alpha})`;
        ctx.shadowColor = "rgba(0,230,118,0.8)";
        ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduce) raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(draw);
    };
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density]);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(11,31,20,0.9),transparent_60%)]" />
      <div className="grid-bg absolute inset-0" />
      <div className="absolute -left-[10%] -top-[20%] h-[60vh] w-[60vw] rounded-full bg-neon/[0.07] blur-[120px] animate-gradient" />
      <div className="absolute -right-[15%] top-[30%] h-[55vh] w-[45vw] rounded-full bg-emerald-500/[0.05] blur-[120px] animate-gradient [animation-delay:-6s]" />
      <div className="absolute bottom-[-25%] left-[25%] h-[50vh] w-[50vw] rounded-full bg-teal-400/[0.04] blur-[140px] animate-gradient [animation-delay:-11s]" />
      <svg className="absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="none">
        <defs>
          <linearGradient id="beam" x1="0" x2="1">
            <stop offset="0" stopColor="#00e676" stopOpacity="0" />
            <stop offset="0.5" stopColor="#00e676" stopOpacity="0.7" />
            <stop offset="1" stopColor="#00e676" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="22%" x2="100%" y2="22%" stroke="rgba(229,231,235,0.035)" />
        <rect y="22%" height="1" width="18%" fill="url(#beam)">
          <animate attributeName="x" from="-20%" to="120%" dur="9s" repeatCount="indefinite" />
        </rect>
        <line x1="0" y1="78%" x2="100%" y2="78%" stroke="rgba(229,231,235,0.035)" />
        <rect y="78%" height="1" width="14%" fill="url(#beam)">
          <animate attributeName="x" from="120%" to="-20%" dur="13s" repeatCount="indefinite" />
        </rect>
      </svg>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
