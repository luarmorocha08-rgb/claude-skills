"use client";
import { createContext, useContext, type ReactNode } from "react";
import type { Permission } from "@/lib/permissions";

export type ClientUser = {
  id: string;
  name: string;
  email: string;
  title: string | null;
  avatarUrl: string | null;
  roleName: string;
  isAdmin: boolean;
  permissions: Permission[];
};

const Ctx = createContext<ClientUser | null>(null);
export const UserProvider = ({ user, children }: { user: ClientUser; children: ReactNode }) => <Ctx.Provider value={user}>{children}</Ctx.Provider>;

export function useUser() {
  const u = useContext(Ctx);
  if (!u) throw new Error("useUser fora do UserProvider");
  return u;
}
export function useCan() {
  const u = useUser();
  return (p: Permission) => u.permissions.includes(p);
}
