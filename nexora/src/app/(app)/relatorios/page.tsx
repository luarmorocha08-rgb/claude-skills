import { requireUser } from "@/lib/auth";
import { isUuid } from "@/lib/access";
import { resolvePeriod, toISODate } from "@/lib/period";
import { getCatalog, getTeam } from "@/lib/queries/lookups";
import { getReport } from "@/lib/queries/reports";
import { ReportsView } from "./ReportsView";

export const metadata = { title: "Relatórios" };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser("reports.view");
  const sp = await searchParams;
  const period = resolvePeriod(sp.p, sp.from, sp.to);
  const owner = sp.owner && isUuid(sp.owner) ? sp.owner : "";
  const category = sp.category && isUuid(sp.category) ? sp.category : "";
  const [report, team, catalog] = await Promise.all([getReport(period, { ownerId: owner || undefined, categoryId: category || undefined }), getTeam(true), getCatalog()]);
  return (
    <ReportsView
      report={report}
      period={{ key: period.key, label: period.label, bucket: period.bucket, from: toISODate(period.from), to: toISODate(period.to) }}
      filters={{ owner, category }}
      team={team.map((t) => ({ id: t.id, name: t.name }))}
      categories={catalog.map((c) => ({ id: c.id, name: c.name }))}
    />
  );
}
