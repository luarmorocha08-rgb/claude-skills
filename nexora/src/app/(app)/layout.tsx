import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, count, eq, isNull } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/shell/AppShell";
import { UserProvider } from "@/components/shell/UserContext";
import { LoadingScreen } from "@/components/effects/LoadingScreen";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!user.onboardedAt) redirect("/onboarding");
  const [{ n }] = await db
    .select({ n: count() })
    .from(schema.notifications)
    .where(and(eq(schema.notifications.userId, user.id), isNull(schema.notifications.readAt)));
  const boot = (await cookies()).has("nx_boot");
  return (
    <UserProvider
      user={{ id: user.id, name: user.name, email: user.email, title: user.title, avatarUrl: user.avatarUrl, roleName: user.roleName, isAdmin: user.isAdmin, permissions: user.permissions }}
    >
      {boot && <LoadingScreen />}
      <AppShell unread={n}>{children}</AppShell>
    </UserProvider>
  );
}
