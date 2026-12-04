import { requireUser } from "@/lib/auth";
import { OnboardingView } from "./OnboardingView";

export const metadata = { title: "Bem-vindo" };

export default async function OnboardingPage() {
  const user = await requireUser();
  return <OnboardingView firstName={user.name.split(" ")[0]!} permissions={user.permissions} />;
}
