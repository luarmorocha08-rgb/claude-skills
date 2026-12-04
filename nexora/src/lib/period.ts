export type PeriodKey = "today" | "7d" | "30d" | "90d" | "custom";

export type Period = { key: PeriodKey; from: Date; to: Date; label: string; bucket: "day" | "week" | "month" };

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

export function resolvePeriod(p?: string, fromStr?: string, toStr?: string): Period {
  const now = new Date();
  const key = (["today", "7d", "30d", "90d", "custom"].includes(p ?? "") ? p : "30d") as PeriodKey;
  if (key === "custom" && fromStr && toStr) {
    const from = startOfDay(new Date(fromStr + "T12:00:00"));
    const to = endOfDay(new Date(toStr + "T12:00:00"));
    if (!isNaN(+from) && !isNaN(+to) && from <= to) {
      const days = (+to - +from) / 864e5;
      return { key, from, to, label: "Período personalizado", bucket: days > 120 ? "month" : days > 45 ? "week" : "day" };
    }
  }
  const days = key === "today" ? 0 : key === "7d" ? 6 : key === "90d" ? 89 : 29;
  const from = startOfDay(new Date(now.getTime() - days * 864e5));
  const label = { today: "Hoje", "7d": "Últimos 7 dias", "30d": "Últimos 30 dias", "90d": "Últimos 90 dias", custom: "Últimos 30 dias" }[key];
  return { key: key === "custom" ? "30d" : key, from, to: endOfDay(now), label, bucket: key === "90d" ? "week" : "day" };
}

export function previousRange(p: Period) {
  const len = +p.to - +p.from;
  return { from: new Date(+p.from - len - 1), to: new Date(+p.from - 1) };
}

export const toISODate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
