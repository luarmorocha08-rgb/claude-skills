"use client";
import type { ReactNode } from "react";
import { Mascot, type MascotMood } from "@/components/brand/Mascot";

export function EmptyState({ title, description, action, mood = "thinking", compact }: { title: string; description?: string; action?: ReactNode; mood?: MascotMood; compact?: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <Mascot mood={mood} size={compact ? 84 : 120} />
      <h3 className="mt-3 font-display text-base font-semibold text-fg">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-fg-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
