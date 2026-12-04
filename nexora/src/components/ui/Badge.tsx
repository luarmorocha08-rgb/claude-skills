import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CLIENT_STATUS, DELIVERY_STATUS, type ClientStatus, type DeliveryStatus } from "@/lib/constants";
import { Icon } from "./Icon";

export function Badge({ children, color, className }: { children: ReactNode; color?: string; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-medium", className)}
      style={color ? { color, borderColor: color + "40", background: color + "14" } : undefined}
    >
      {children}
    </span>
  );
}

export function DeliveryStatusBadge({ status }: { status: DeliveryStatus }) {
  const s = DELIVERY_STATUS[status];
  return (
    <Badge color={s.color}>
      <Icon name={s.icon} className="h-3 w-3" />
      {s.label}
    </Badge>
  );
}

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const s = CLIENT_STATUS[status];
  return (
    <Badge color={s.color}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
      {s.label}
    </Badge>
  );
}
