import { requireUser } from "@/lib/auth";
import { resolvePeriod, toISODate } from "@/lib/period";
import { getDashboard } from "@/lib/queries/dashboard";
import { DashboardView } from "./DashboardView";

export const metadata = { title: "Visão Geral" };

export default async function DashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const period = resolvePeriod(sp.p, sp.from, sp.to);
  const scope = sp.scope === "me" ? "me" : "team";
  const data = await getDashboard(user, period, scope);
  return (
    <DashboardView
      data={data}
      period={{ key: period.key, label: period.label, bucket: period.bucket, from: toISODate(period.from), to: toISODate(period.to) }}
      scope={data.teamView ? "team" : "me"}
      firstName={user.name.split(" ")[0]!}
      denied={sp.denied === "1"}
    />
  );
}
