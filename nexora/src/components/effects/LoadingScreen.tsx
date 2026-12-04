"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { Mascot } from "@/components/brand/Mascot";

/**
 * Brand intro shown once per login session (cookie `nx_boot` set at sign-in).
 * The app renders underneath; the overlay only covers while the mark finishes drawing.
 */
export function LoadingScreen() {
  const [show, setShow] = useState(true);
  useEffect(() => {
    document.cookie = "nx_boot=; Max-Age=0; path=/";
    const t = setTimeout(() => setShow(false), 1150);
    return () => clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-[200] grid place-items-center bg-ink"
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 0.45 }}
          onClick={() => setShow(false)}
        >
          <div className="absolute inset-0 overflow-hidden">
            {Array.from({ length: 28 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute h-1 w-1 rounded-full bg-neon shadow-[0_0_8px_#00e676]"
                style={{ left: "50%", top: "50%" }}
                initial={{ x: 0, y: 0, opacity: 0 }}
                animate={{ x: Math.cos((i / 28) * Math.PI * 2) * (120 + (i % 5) * 30), y: Math.sin((i / 28) * Math.PI * 2) * (120 + (i % 5) * 30), opacity: [0, 1, 0] }}
                transition={{ duration: 1.1, delay: 0.1 + (i % 7) * 0.03, ease: "easeOut" }}
              />
            ))}
          </div>
          <div className="relative flex flex-col items-center">
            <motion.div className="absolute h-40 w-40 rounded-full bg-neon/20 blur-3xl" animate={{ scale: [0.6, 1.2, 1], opacity: [0, 1, 0.6] }} transition={{ duration: 1 }} />
            <LogoMark size={92} build />
            <motion.p
              className="mt-6 font-display text-2xl font-semibold tracking-tight text-white"
              initial={{ opacity: 0, letterSpacing: "0.3em" }}
              animate={{ opacity: 1, letterSpacing: "-0.01em" }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              Nexora
            </motion.p>
            <motion.div className="mt-3 h-px w-40 origin-left bg-gradient-to-r from-transparent via-neon to-transparent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3, duration: 0.8 }} />
          </div>
          <motion.div className="absolute bottom-8 right-8 opacity-80" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 0.85, y: 0 }} transition={{ delay: 0.5 }}>
            <Mascot mood="wave" size={70} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
