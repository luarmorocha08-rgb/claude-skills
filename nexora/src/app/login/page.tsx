import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { LoginView } from "./LoginView";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  if (await getSessionUser()) redirect("/dashboard");
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
  return <LoginView next={safeNext} />;
}
