import { cn, initials } from "@/lib/utils";

const HUES = ["#14b84a", "#338ced", "#e76624", "#9887ef", "#d28e05"];

export function Avatar({ name, src, size = 32, className, ring }: { name: string; src?: string | null; size?: number; className?: string; ring?: boolean }) {
  const hue = HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length];
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-semibold text-white", ring && "ring-2 ring-neon/50 ring-offset-2 ring-offset-ink", className)}
      style={{ width: size, height: size, fontSize: size * 0.38, background: src ? undefined : `linear-gradient(135deg, ${hue}, ${hue}88)` }}
      title={name}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
